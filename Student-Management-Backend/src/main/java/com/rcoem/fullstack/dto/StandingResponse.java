package com.rcoem.fullstack.dto;

public record StandingResponse(Long studentId, String name, long totalPoints, long rank, long totalStudents) {
}
