package com.rcoem.fullstack.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rcoem.fullstack.dto.ErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.Instant;

/** 401 for missing, invalid or expired JWTs, in the same JSON shape as every other error. */
@Component
public class RestAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private final ObjectMapper objectMapper;

    public RestAuthenticationEntryPoint(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException ex)
            throws IOException {
        Object reason = request.getAttribute(JwtAuthenticationFilter.AUTH_ERROR_ATTRIBUTE);
        String code = "UNAUTHORIZED";
        String message = "Authentication required. Please log in.";
        if (JwtAuthenticationFilter.TOKEN_EXPIRED.equals(reason)) {
            code = JwtAuthenticationFilter.TOKEN_EXPIRED;
            message = "Your session has expired. Please log in again.";
        } else if (JwtAuthenticationFilter.TOKEN_INVALID.equals(reason)) {
            code = JwtAuthenticationFilter.TOKEN_INVALID;
            message = "Invalid authentication token. Please log in again.";
        }
        write(response, request, HttpStatus.UNAUTHORIZED, code, message);
    }

    private void write(HttpServletResponse response, HttpServletRequest request, HttpStatus status,
                       String code, String message) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getOutputStream(),
                new ErrorResponse(Instant.now(), status.value(), status.getReasonPhrase(), code, message,
                        request.getRequestURI(), null));
    }
}
