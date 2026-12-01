package com.rcoem.fullstack.services;

import com.rcoem.fullstack.domain.StudentProfile;
import com.rcoem.fullstack.domain.StudentProfileRepository;
import com.rcoem.fullstack.dto.LeaderboardEntry;
import com.rcoem.fullstack.dto.PageResponse;
import com.rcoem.fullstack.dto.TeacherStudentEntry;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Ranking policy: total points DESC, then name ASC, then id ASC (unique ranks 1..N).
 * The page of rows is loaded with JPA Pageable; the true rank of each row is computed in SQL with
 * ROW_NUMBER() using the same policy, so rank stays correct even when the client sorts by name.
 */
@Service
public class LeaderboardService {

    private final StudentProfileRepository profileRepository;
    private final int maxPageSize;

    public LeaderboardService(StudentProfileRepository profileRepository,
                              @Value("${app.pagination.max-page-size:50}") int maxPageSize) {
        this.profileRepository = profileRepository;
        this.maxPageSize = maxPageSize;
    }

    @Transactional(readOnly = true)
    public PageResponse<LeaderboardEntry> leaderboard(String q, int page, int size, String sort) {
        Page<StudentProfile> result = load(q, page, size, sort);
        Map<Long, Long> ranks = ranks(result.getContent());
        return PageResponse.of(result, sp -> new LeaderboardEntry(ranks.get(sp.getId()), sp.getId(),
                sp.getUser().getName(), sp.getTotalPoints()));
    }

    @Transactional(readOnly = true)
    public PageResponse<TeacherStudentEntry> students(String q, int page, int size, String sort) {
        Page<StudentProfile> result = load(q, page, size, sort);
        Map<Long, Long> ranks = ranks(result.getContent());
        return PageResponse.of(result, sp -> new TeacherStudentEntry(ranks.get(sp.getId()), sp.getId(),
                sp.getUser().getId(), sp.getUser().getName(), sp.getUser().getEmail(), sp.getTotalPoints()));
    }

    private Page<StudentProfile> load(String q, int page, int size, String sort) {
        var pageable = PageRequestFactory.studentPage(page, size, sort, maxPageSize);
        return profileRepository.search(likePattern(q), pageable);
    }

    private Map<Long, Long> ranks(List<StudentProfile> profiles) {
        Map<Long, Long> map = new HashMap<>();
        if (profiles.isEmpty()) {
            return map;
        }
        List<Long> ids = profiles.stream().map(StudentProfile::getId).toList();
        for (Object[] row : profileRepository.findRanks(ids)) {
            map.put(((Number) row[0]).longValue(), ((Number) row[1]).longValue());
        }
        return map;
    }

    static String likePattern(String q) {
        if (q == null || q.isBlank()) {
            return "%";
        }
        String escaped = q.trim().toLowerCase(Locale.ROOT)
                .replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
        return "%" + escaped + "%";
    }
}
