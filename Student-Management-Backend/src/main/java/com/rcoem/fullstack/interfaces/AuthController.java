package com.rcoem.fullstack.interfaces;

import com.rcoem.fullstack.dto.LoginRequest;
import com.rcoem.fullstack.dto.LoginResponse;
import com.rcoem.fullstack.dto.RegistrationRequest;
import com.rcoem.fullstack.dto.UserResponse;
import com.rcoem.fullstack.security.AuthUser;
import com.rcoem.fullstack.services.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegistrationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    /** Lets the app validate a stored token when it restarts (401 if expired/invalid). */
    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal AuthUser user) {
        return new UserResponse(user.id(), user.name(), user.email(), user.role());
    }
}
