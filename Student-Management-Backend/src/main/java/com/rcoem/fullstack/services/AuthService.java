package com.rcoem.fullstack.services;

import com.rcoem.fullstack.domain.Role;
import com.rcoem.fullstack.domain.StudentProfile;
import com.rcoem.fullstack.domain.StudentProfileRepository;
import com.rcoem.fullstack.domain.User;
import com.rcoem.fullstack.domain.UserRepository;
import com.rcoem.fullstack.dto.LoginRequest;
import com.rcoem.fullstack.dto.LoginResponse;
import com.rcoem.fullstack.dto.RegistrationRequest;
import com.rcoem.fullstack.dto.UserResponse;
import com.rcoem.fullstack.exception.BadRequestException;
import com.rcoem.fullstack.exception.ConflictException;
import com.rcoem.fullstack.exception.InvalidCredentialsException;
import com.rcoem.fullstack.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, StudentProfileRepository studentProfileRepository,
                       PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    /** Creates the user (BCrypt hash) and, for students, the zero-point profile - in one transaction. */
    @Transactional
    public UserResponse register(RegistrationRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new BadRequestException("PASSWORD_MISMATCH", "Passwords do not match",
                    Map.of("confirmPassword", "Passwords do not match"));
        }
        String email = normaliseEmail(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("EMAIL_ALREADY_REGISTERED", "An account with this email already exists");
        }
        User user = userRepository.save(new User(request.name().trim(), email,
                passwordEncoder.encode(request.password()), request.role()));
        if (user.getRole() == Role.STUDENT) {
            studentProfileRepository.save(new StudentProfile(user));
        }
        return UserResponse.from(user);
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(normaliseEmail(request.email()))
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                .orElseThrow(InvalidCredentialsException::new);
        return new LoginResponse(jwtService.generateToken(user), "Bearer", jwtService.getExpiresInSeconds(),
                UserResponse.from(user));
    }

    static String normaliseEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
