package com.rcoem.fullstack.dto;

import com.rcoem.fullstack.domain.Role;

import java.time.Instant;

public record StudentProfileResponse(Long studentId, Long userId, String name, String email, Role role,
                                     long totalPoints, long rank, long totalStudents, Instant joinedAt) {
}
