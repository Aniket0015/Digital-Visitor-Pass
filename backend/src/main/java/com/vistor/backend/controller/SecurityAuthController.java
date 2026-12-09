package com.vistor.backend.controller;

import com.vistor.backend.dto.SecurityLoginRequest;
import com.vistor.backend.dto.SecurityLoginResponse;
import com.vistor.backend.service.SecurityAuthService;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/security")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class SecurityAuthController {

    private final SecurityAuthService authService;

    public SecurityAuthController(SecurityAuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public SecurityLoginResponse login(
            @RequestBody SecurityLoginRequest request,
            HttpSession session) {

        SecurityLoginResponse response = authService.login(request);
        session.setAttribute("SECURITY_SESSION", response);
        return response;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentSession(HttpSession session) {
        Object user = session.getAttribute("SECURITY_SESSION");
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Not authenticated"));
        }
        return ResponseEntity.ok(user);
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok(Map.of("message", "Logged out"));
    }
}