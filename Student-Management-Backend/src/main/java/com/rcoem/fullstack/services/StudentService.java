package com.rcoem.fullstack.services;

import com.rcoem.fullstack.domain.StudentProfile;
import com.rcoem.fullstack.domain.StudentProfileRepository;
import com.rcoem.fullstack.dto.StandingResponse;
import com.rcoem.fullstack.dto.StudentProfileResponse;
import com.rcoem.fullstack.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentService {

    private final StudentProfileRepository profileRepository;

    public StudentService(StudentProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    @Transactional(readOnly = true)
    public StudentProfileResponse myProfile(Long userId) {
        StudentProfile profile = find(userId);
        return new StudentProfileResponse(profile.getId(), profile.getUser().getId(), profile.getUser().getName(),
                profile.getUser().getEmail(), profile.getUser().getRole(), profile.getTotalPoints(),
                profileRepository.findRank(profile.getId()).longValue(), profileRepository.count(),
                profile.getUser().getCreatedAt());
    }

    @Transactional(readOnly = true)
    public StandingResponse myStanding(Long userId) {
        StudentProfile profile = find(userId);
        return new StandingResponse(profile.getId(), profile.getUser().getName(), profile.getTotalPoints(),
                profileRepository.findRank(profile.getId()).longValue(), profileRepository.count());
    }

    private StudentProfile find(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("STUDENT_PROFILE_NOT_FOUND",
                        "No student profile exists for this account"));
    }
}
