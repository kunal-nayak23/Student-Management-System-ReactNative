package com.rcoem.fullstack;

import com.rcoem.fullstack.domain.Role;
import com.rcoem.fullstack.domain.User;
import com.rcoem.fullstack.security.JwtService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private static final String SECRET = "unit-test-secret-that-is-at-least-32-chars-long";

    private User user() {
        User u = new User("Kunal", "kunal@example.com", "hash", Role.STUDENT);
        ReflectionTestUtils.setField(u, "id", 7L);
        return u;
    }

    @Test
    void generatedTokenCanBeParsed() {
        JwtService service = new JwtService(SECRET, Duration.ofMinutes(5));
        Claims claims = service.parse(service.generateToken(user()));
        assertEquals("7", claims.getSubject());
        assertEquals("STUDENT", claims.get("role", String.class));
        assertEquals("kunal@example.com", claims.get("email", String.class));
    }

    @Test
    void expiredTokenIsRejectedWithExpiredException() {
        JwtService service = new JwtService(SECRET, Duration.ofMinutes(-5));
        String token = service.generateToken(user());
        assertThrows(ExpiredJwtException.class, () -> service.parse(token));
    }

    @Test
    void tamperedOrGarbageTokenIsRejected() {
        JwtService service = new JwtService(SECRET, Duration.ofMinutes(5));
        String token = service.generateToken(user());
        assertThrows(JwtException.class, () -> service.parse(token + "x"));
        assertThrows(JwtException.class, () -> service.parse("not-a-jwt"));
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        JwtService other = new JwtService("another-secret-that-is-also-32-chars-or-more!!", Duration.ofMinutes(5));
        JwtService service = new JwtService(SECRET, Duration.ofMinutes(5));
        assertThrows(JwtException.class, () -> service.parse(other.generateToken(user())));
    }

    @Test
    void shortSecretIsRefused() {
        assertThrows(IllegalStateException.class, () -> new JwtService("short", Duration.ofMinutes(5)));
    }
}
