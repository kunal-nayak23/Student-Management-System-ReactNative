package com.rcoem.fullstack.domain;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PointTransactionRepository extends JpaRepository<PointTransaction, Long> {

    @Override
    @EntityGraph(attributePaths = {"student", "student.user", "teacher"})
    Page<PointTransaction> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"student", "student.user", "teacher"})
    Page<PointTransaction> findByStudentId(Long studentId, Pageable pageable);
}
