package com.rcoem.fullstack.interfaces;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    /** Public connectivity check: open http://&lt;host&gt;:9095/ums/api/v1/health in a phone browser. */
    @GetMapping
    public Map<String, String> health() {
        return Map.of("status", "UP", "service", "student-management-backend");
    }
}
