package com.rcoem.fullstack.services;

import com.rcoem.fullstack.domain.PointTransaction;
import com.rcoem.fullstack.domain.PointTransactionRepository;
import com.rcoem.fullstack.domain.Role;
import com.rcoem.fullstack.domain.StudentProfile;
import com.rcoem.fullstack.domain.StudentProfileRepository;
import com.rcoem.fullstack.domain.User;
import com.rcoem.fullstack.domain.UserRepository;
import com.rcoem.fullstack.dto.AwardPointsRequest;
import com.rcoem.fullstack.dto.AwardPointsResponse;
import com.rcoem.fullstack.dto.PageResponse;
import com.rcoem.fullstack.dto.PointTransactionResponse;
import com.rcoem.fullstack.exception.BadRequestException;
import com.rcoem.fullstack.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PointService {

    private final StudentProfileRepository profileRepository;
    private final PointTransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final int maxPageSize;
    private final long maxPerTransaction;

    public PointService(StudentProfileRepository profileRepository,
                        PointTransactionRepository transactionRepository,
                        UserRepository userRepository,
                        @Value("${app.pagination.max-page-size:50}") int maxPageSize,
                        @Value("${app.points.max-per-transaction:100000}") long maxPerTransaction) {
        this.profileRepository = profileRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.maxPageSize = maxPageSize;
        this.maxPerTransaction = maxPerTransaction;
    }

    /**
     * Award (points &gt; 0) or adjust (points &lt; 0) a student's points. The profile row is locked,
     * the balance and the transaction row are written in ONE database transaction, so totals and
     * history can never disagree.
     */
    @Transactional
    public AwardPointsResponse award(Long teacherUserId, AwardPointsRequest request) {
        long points = request.points();
        if (points == 0) {
            throw new BadRequestException("INVALID_POINTS", "Points must not be zero",
                    java.util.Map.of("points", "Points must not be zero"));
        }
        if (Math.abs(points) > maxPerTransaction) {
            throw new BadRequestException("INVALID_POINTS",
                    "Points per transaction must be between -" + maxPerTransaction + " and " + maxPerTransaction,
                    java.util.Map.of("points", "Must be between -" + maxPerTransaction + " and " + maxPerTransaction));
        }
        String reason = request.reason().trim();
        if (reason.length() < 3) {
            throw new BadRequestException("INVALID_REASON", "Reason must be at least 3 characters",
                    java.util.Map.of("reason", "Reason must be at least 3 characters"));
        }

        User teacher = userRepository.findById(teacherUserId)
                .filter(u -> u.getRole() == Role.TEACHER)
                .orElseThrow(() -> new ResourceNotFoundException("TEACHER_NOT_FOUND", "Teacher account not found"));

        StudentProfile profile = profileRepository.findByIdForUpdate(request.studentId())
                .orElseThrow(() -> new ResourceNotFoundException("STUDENT_NOT_FOUND",
                        "Student " + request.studentId() + " not found"));

        long previous = profile.getTotalPoints();
        long updated = previous + points;
        if (updated < 0) {
            throw new BadRequestException("INVALID_POINT_ADJUSTMENT",
                    "Cannot deduct " + Math.abs(points) + " points: the student only has " + previous + " points");
        }

        profile.setTotalPoints(updated);
        profileRepository.saveAndFlush(profile);
        PointTransaction tx = transactionRepository.saveAndFlush(
                new PointTransaction(profile, teacher, points, reason, updated));

        long newRank = profileRepository.findRank(profile.getId()).longValue();
        return new AwardPointsResponse(tx.getId(), profile.getId(), profile.getUser().getName(), teacher.getId(),
                teacher.getName(), points, reason, previous, updated, newRank, tx.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public PageResponse<PointTransactionResponse> history(Long studentId, int page, int size) {
        PageRequestFactory.validatePaging(page, size, maxPageSize);
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id")));
        Page<PointTransaction> result;
        if (studentId == null) {
            result = transactionRepository.findAll(pageable);
        } else {
            if (!profileRepository.existsById(studentId)) {
                throw new ResourceNotFoundException("STUDENT_NOT_FOUND", "Student " + studentId + " not found");
            }
            result = transactionRepository.findByStudentId(studentId, pageable);
        }
        return PageResponse.of(result, t -> new PointTransactionResponse(t.getId(), t.getStudent().getId(),
                t.getStudent().getUser().getName(), t.getTeacher().getId(), t.getTeacher().getName(),
                t.getPoints(), t.getReason(), t.getBalanceAfter(), t.getCreatedAt()));
    }
}
