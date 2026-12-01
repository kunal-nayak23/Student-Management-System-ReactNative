package com.rcoem.fullstack.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "student_profiles")
public class StudentProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "total_points", nullable = false)
    private long totalPoints;

    protected StudentProfile() {
    }

    public StudentProfile(User user) {
        this.user = user;
        this.totalPoints = 0;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public long getTotalPoints() { return totalPoints; }
    public void setTotalPoints(long totalPoints) { this.totalPoints = totalPoints; }
}
