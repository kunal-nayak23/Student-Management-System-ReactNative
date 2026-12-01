package com.rcoem.fullstack.dto;

import java.time.Instant;

public record PointTransactionResponse(Long id, Long studentId, String studentName, Long teacherId,
                                       String teacherName, long points, String reason, long balanceAfter,
                                       Instant createdAt) {
}
