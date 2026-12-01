package com.rcoem.fullstack.interfaces;

import com.rcoem.fullstack.dto.LeaderboardEntry;
import com.rcoem.fullstack.dto.PageResponse;
import com.rcoem.fullstack.dto.StandingResponse;
import com.rcoem.fullstack.security.AuthUser;
import com.rcoem.fullstack.services.LeaderboardService;
import com.rcoem.fullstack.services.StudentService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/leaderboard")
public class LeaderboardController {

    private final LeaderboardService leaderboardService;
    private final StudentService studentService;

    public LeaderboardController(LeaderboardService leaderboardService, StudentService studentService) {
        this.leaderboardService = leaderboardService;
        this.studentService = studentService;
    }

    /** GET /api/v1/leaderboard?page=0&size=10&sort=totalPoints,desc */
    @GetMapping
    public PageResponse<LeaderboardEntry> leaderboard(@RequestParam(defaultValue = "0") int page,
                                                      @RequestParam(defaultValue = "10") int size,
                                                      @RequestParam(defaultValue = "totalPoints,desc") String sort,
                                                      @RequestParam(required = false) String q) {
        return leaderboardService.leaderboard(q, page, size, sort);
    }

    @GetMapping("/me")
    public StandingResponse me(@AuthenticationPrincipal AuthUser user) {
        return studentService.myStanding(user.id());
    }
}
