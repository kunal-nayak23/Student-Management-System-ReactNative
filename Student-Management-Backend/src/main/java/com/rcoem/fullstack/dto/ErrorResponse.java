package com.rcoem.fullstack.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.Map;

/** Single JSON error shape used by every failing endpoint (including 401/403 from the security layer). */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(Instant timestamp, int status, String error, String code, String message,
                            String path, Map<String, String> fieldErrors) {
}
