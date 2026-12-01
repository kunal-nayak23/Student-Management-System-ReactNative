package com.rcoem.fullstack;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end test against a REAL PostgreSQL (Flyway + Hibernate validate + security + JWT).
 * Disabled unless RUN_DB_TESTS=true, because it needs the database and DB_PASSWORD / JWT_SECRET env vars.
 *
 *   RUN_DB_TESTS=true DB_PASSWORD=... JWT_SECRET=... ./mvnw test
 */
@SpringBootTest
@AutoConfigureMockMvc
@EnabledIfEnvironmentVariable(named = "RUN_DB_TESTS", matches = "true")
class ApiFlowIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;

    private static final String PASSWORD = "Passw0rd123";

    private JsonNode send(MockHttpServletRequestBuilder req, int expectedStatus) throws Exception {
        MvcResult r = mvc.perform(req).andExpect(status().is(expectedStatus)).andReturn();
        String body = r.getResponse().getContentAsString();
        return body.isBlank() ? mapper.createObjectNode() : mapper.readTree(body);
    }

    private MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder b, Object body) throws Exception {
        return b.contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(body));
    }

    private void register(String name, String email, String role, int expected) throws Exception {
        send(json(post("/api/v1/auth/register"), Map.of("name", name, "email", email, "password", PASSWORD,
                "confirmPassword", PASSWORD, "role", role)), expected);
    }

    private String login(String email) throws Exception {
        return send(json(post("/api/v1/auth/login"), Map.of("email", email, "password", PASSWORD)), 200).get("token").asText();
    }

    @Test
    void fullFlow() throws Exception {
        String run = UUID.randomUUID().toString().substring(0, 8);
        String teacherEmail = "teacher-" + run + "@test.com";
        String aEmail = "a-" + run + "@test.com";
        String bEmail = "b-" + run + "@test.com";

        register("Teacher " + run, teacherEmail, "TEACHER", 201);
        register("Aaa " + run, aEmail, "STUDENT", 201);
        register("Bbb " + run, bEmail, "STUDENT", 201);
        register("Dup", aEmail, "STUDENT", 409);                               // duplicate email
        send(json(post("/api/v1/auth/register"), Map.of("name", "X", "email", "bad", "password", "1",
                "confirmPassword", "2", "role", "STUDENT")), 400);              // validation

        send(json(post("/api/v1/auth/login"), Map.of("email", aEmail, "password", "wrong-pass1")), 401);

        String teacher = login(teacherEmail);
        String a = login(aEmail);
        String b = login(bEmail);

        // 401 without token, 401 with garbage token, 403 for a student on a teacher API
        send(get("/api/v1/leaderboard"), 401);
        send(get("/api/v1/leaderboard").header("Authorization", "Bearer garbage"), 401);
        send(get("/api/v1/teacher/students").header("Authorization", "Bearer " + a), 403);

        long aStudentId = send(get("/api/v1/students/me").header("Authorization", "Bearer " + a), 200).get("studentId").asLong();
        long bStudentId = send(get("/api/v1/students/me").header("Authorization", "Bearer " + b), 200).get("studentId").asLong();

        // Student cannot award points
        send(json(post("/api/v1/teacher/points").header("Authorization", "Bearer " + a),
                Map.of("studentId", aStudentId, "points", 10, "reason", "cheat")), 403);

        // Teacher awards: A gets 50000, B gets 30000 -> A ranks above B
        send(json(post("/api/v1/teacher/points").header("Authorization", "Bearer " + teacher),
                Map.of("studentId", aStudentId, "points", 50000, "reason", "Hackathon win")), 201);
        send(json(post("/api/v1/teacher/points").header("Authorization", "Bearer " + teacher),
                Map.of("studentId", bStudentId, "points", 30000, "reason", "Quiz")), 201);
        long rankA1 = send(get("/api/v1/leaderboard/me").header("Authorization", "Bearer " + a), 200).get("rank").asLong();
        long rankB1 = send(get("/api/v1/leaderboard/me").header("Authorization", "Bearer " + b), 200).get("rank").asLong();
        assertTrue(rankA1 < rankB1, "A should outrank B");

        // Invalid transactions
        send(json(post("/api/v1/teacher/points").header("Authorization", "Bearer " + teacher),
                Map.of("studentId", bStudentId, "points", -30001, "reason", "Too harsh")), 400);   // negative balance
        send(json(post("/api/v1/teacher/points").header("Authorization", "Bearer " + teacher),
                Map.of("studentId", bStudentId, "points", 0, "reason", "Nothing")), 400);
        send(json(post("/api/v1/teacher/points").header("Authorization", "Bearer " + teacher),
                Map.of("studentId", 999999999L, "points", 5, "reason", "Ghost")), 404);

        // B overtakes A (30000 + 40000 = 70000 > 50000)
        JsonNode award = send(json(post("/api/v1/teacher/points").header("Authorization", "Bearer " + teacher),
                Map.of("studentId", bStudentId, "points", 40000, "reason", "Final exam")), 201);
        assertEquals(70000, award.get("newTotal").asLong());
        long rankA2 = send(get("/api/v1/leaderboard/me").header("Authorization", "Bearer " + a), 200).get("rank").asLong();
        long rankB2 = send(get("/api/v1/leaderboard/me").header("Authorization", "Bearer " + b), 200).get("rank").asLong();
        assertTrue(rankB2 < rankA2, "B should now outrank A");

        // Pagination / sorting / history
        send(get("/api/v1/leaderboard?page=0&size=1&sort=totalPoints,desc").header("Authorization", "Bearer " + a), 200);
        send(get("/api/v1/leaderboard?size=500").header("Authorization", "Bearer " + a), 400);
        send(get("/api/v1/leaderboard?sort=password,asc").header("Authorization", "Bearer " + a), 400);
        mvc.perform(get("/api/v1/teacher/points/history?studentId=" + bStudentId + "&size=10")
                        .header("Authorization", "Bearer " + teacher))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(2))
                .andExpect(jsonPath("$.content[0].points").value(40000));
    }
}
