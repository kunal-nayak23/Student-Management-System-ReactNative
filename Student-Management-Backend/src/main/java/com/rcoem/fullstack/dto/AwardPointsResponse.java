package com.rcoem.fullstack.dto;

import java.time.Instant;

public record AwardPointsResponse(Long transactionId, Long studentId, String studentName, Long teacherId,
                                  String teacherName, long points, String reason, long previousTotal,
                                  long newTotal, long newRank, Instant createdAt) {
}
