package com.rcoem.fullstack.domain;

import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {

    @EntityGraph(attributePaths = "user")
    Optional<StudentProfile> findByUserId(Long userId);

    /** Row lock so two teachers awarding points concurrently cannot overwrite each other. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select sp from StudentProfile sp where sp.id = :id")
    Optional<StudentProfile> findByIdForUpdate(@Param("id") Long id);

    /**
     * Server-side paged + sorted search. {@code pattern} must already be lower-cased and wrapped in %...%.
     * Sorting comes from the Pageable (whitelisted and made deterministic in PageRequestFactory).
     */
    @EntityGraph(attributePaths = "user")
    @Query(value = "select sp from StudentProfile sp "
            + "where lower(sp.user.name) like :pattern escape '\\' or lower(sp.user.email) like :pattern escape '\\'",
            countQuery = "select count(sp) from StudentProfile sp "
                    + "where lower(sp.user.name) like :pattern escape '\\' or lower(sp.user.email) like :pattern escape '\\'")
    Page<StudentProfile> search(@Param("pattern") String pattern, Pageable pageable);

    /**
     * Ranking policy (single source of truth):
     * total_points DESC, then name ASC, then profile id ASC. Every student gets a unique rank 1..N.
     */
    @Query(value = "SELECT r.position_no FROM ("
            + " SELECT sp.id AS id, ROW_NUMBER() OVER (ORDER BY sp.total_points DESC, u.name ASC, sp.id ASC) AS position_no"
            + " FROM student_profiles sp JOIN users u ON u.id = sp.user_id) r"
            + " WHERE r.id = :profileId", nativeQuery = true)
    Number findRank(@Param("profileId") Long profileId);

    /** Returns rows of [profileId, rank] for the given profile ids, using the same ranking policy. */
    @Query(value = "SELECT r.id, r.position_no FROM ("
            + " SELECT sp.id AS id, ROW_NUMBER() OVER (ORDER BY sp.total_points DESC, u.name ASC, sp.id ASC) AS position_no"
            + " FROM student_profiles sp JOIN users u ON u.id = sp.user_id) r"
            + " WHERE r.id IN (:ids)", nativeQuery = true)
    List<Object[]> findRanks(@Param("ids") Collection<Long> ids);
}
