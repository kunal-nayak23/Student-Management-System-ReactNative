package com.rcoem.fullstack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** points &gt; 0 awards points, points &lt; 0 adjusts (deducts). 0 is rejected in the service. */
public record AwardPointsRequest(
        @NotNull(message = "studentId is required")
        Long studentId,

        @NotNull(message = "points is required")
        Long points,

        @NotBlank(message = "A reason is required")
        @Size(min = 3, max = 255, message = "Reason must be 3-255 characters")
        String reason) {
}
