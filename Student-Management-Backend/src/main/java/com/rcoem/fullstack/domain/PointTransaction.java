package com.rcoem.fullstack.domain;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "point_transactions")
public class PointTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "teacher_id", nullable = false)
    private User teacher;

    /** Positive = award, negative = adjustment/deduction. Never zero. */
    @Column(name = "points", nullable = false)
    private long points;

    @Column(name = "reason", nullable = false, length = 255)
    private String reason;

    @Column(name = "balance_after", nullable = false)
    private long balanceAfter;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected PointTransaction() {
    }

    public PointTransaction(StudentProfile student, User teacher, long points, String reason, long balanceAfter) {
        this.student = student;
        this.teacher = teacher;
        this.points = points;
        this.reason = reason;
        this.balanceAfter = balanceAfter;
    }

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public Long getId() { return id; }
    public StudentProfile getStudent() { return student; }
    public User getTeacher() { return teacher; }
    public long getPoints() { return points; }
    public String getReason() { return reason; }
    public long getBalanceAfter() { return balanceAfter; }
    public Instant getCreatedAt() { return createdAt; }
}
