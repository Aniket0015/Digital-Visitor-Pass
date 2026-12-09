
package com.vistor.backend.controller;

import com.vistor.backend.dto.SecurityLoginRequest;
import com.vistor.backend.dto.SecurityLoginResponse;
import com.vistor.backend.service.SecurityAuthService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/security")
@CrossOrigin(origins = "http://localhost:5173")
public class SecurityAuthController {

    private final SecurityAuthService authService;

    public SecurityAuthController(SecurityAuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public SecurityLoginResponse login(
            @RequestBody SecurityLoginRequest request) {

        return authService.login(request);
    }
}
