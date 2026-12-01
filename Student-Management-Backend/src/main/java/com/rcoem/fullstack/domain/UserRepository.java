package com.rcoem.fullstack.domain;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    /** Emails are stored lower-case; callers must pass a normalised (trimmed, lower-case) email. */
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}
