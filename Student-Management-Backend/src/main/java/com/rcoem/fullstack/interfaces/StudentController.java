package com.rcoem.fullstack.interfaces;

import com.rcoem.fullstack.dto.StudentProfileResponse;
import com.rcoem.fullstack.security.AuthUser;
import com.rcoem.fullstack.services.StudentService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/me")
    public StudentProfileResponse me(@AuthenticationPrincipal AuthUser user) {
        return studentService.myProfile(user.id());
    }
}
