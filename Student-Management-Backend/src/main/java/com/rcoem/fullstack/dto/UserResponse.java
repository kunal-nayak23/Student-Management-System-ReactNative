package com.rcoem.fullstack.dto;

import com.rcoem.fullstack.domain.Role;
import com.rcoem.fullstack.domain.User;

/** Safe view of a user. Deliberately has no password / hash field. */
public record UserResponse(Long id, String name, String email, Role role) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole());
    }
}
