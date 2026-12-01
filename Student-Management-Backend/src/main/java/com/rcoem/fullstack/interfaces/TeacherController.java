package com.rcoem.fullstack.interfaces;

import com.rcoem.fullstack.dto.AwardPointsRequest;
import com.rcoem.fullstack.dto.AwardPointsResponse;
import com.rcoem.fullstack.dto.PageResponse;
import com.rcoem.fullstack.dto.PointTransactionResponse;
import com.rcoem.fullstack.dto.TeacherStudentEntry;
import com.rcoem.fullstack.security.AuthUser;
import com.rcoem.fullstack.services.LeaderboardService;
import com.rcoem.fullstack.services.PointService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Every route here requires ROLE_TEACHER (enforced in SecurityConfig). */
@RestController
@RequestMapping("/api/v1/teacher")
public class TeacherController {

    private final LeaderboardService leaderboardService;
    private final PointService pointService;

    public TeacherController(LeaderboardService leaderboardService, PointService pointService) {
        this.leaderboardService = leaderboardService;
        this.pointService = pointService;
    }

    @GetMapping("/students")
    public PageResponse<TeacherStudentEntry> students(@RequestParam(defaultValue = "0") int page,
                                                      @RequestParam(defaultValue = "10") int size,
                                                      @RequestParam(defaultValue = "totalPoints,desc") String sort,
                                                      @RequestParam(required = false) String q) {
        return leaderboardService.students(q, page, size, sort);
    }

    @PostMapping("/points")
    public ResponseEntity<AwardPointsResponse> award(@AuthenticationPrincipal AuthUser teacher,
                                                     @Valid @RequestBody AwardPointsRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pointService.award(teacher.id(), request));
    }

    @GetMapping("/points/history")
    public PageResponse<PointTransactionResponse> history(@RequestParam(defaultValue = "0") int page,
                                                          @RequestParam(defaultValue = "10") int size,
                                                          @RequestParam(required = false) Long studentId) {
        return pointService.history(studentId, page, size);
    }
}
