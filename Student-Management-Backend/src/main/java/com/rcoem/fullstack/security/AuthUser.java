package com.rcoem.fullstack.security;

import com.rcoem.fullstack.domain.Role;

/** Authenticated principal placed in the SecurityContext by JwtAuthenticationFilter. */
public record AuthUser(Long id, String email, String name, Role role) {
}
