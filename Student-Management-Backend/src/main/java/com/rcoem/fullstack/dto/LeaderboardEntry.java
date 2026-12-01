package com.rcoem.fullstack.dto;

/** Public leaderboard row. No email on purpose (students see each other). */
public record LeaderboardEntry(long rank, Long studentId, String name, long totalPoints) {
}
