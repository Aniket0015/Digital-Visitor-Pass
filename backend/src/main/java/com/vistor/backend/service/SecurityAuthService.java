
package com.vistor.backend.service;

import com.vistor.backend.dto.SecurityLoginRequest;
import com.vistor.backend.dto.SecurityLoginResponse;
import com.vistor.backend.model.SecurityUser;
import com.vistor.backend.repository.SecurityUserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SecurityAuthService {

    private final SecurityUserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public SecurityAuthService(
            SecurityUserRepository repository,
            PasswordEncoder passwordEncoder) {

        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public SecurityLoginResponse login(SecurityLoginRequest request) {

        if (request == null ||
                request.getEmail() == null ||
                request.getPassword() == null ||
                request.getEmail().isBlank() ||
                request.getPassword().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Email and password are required"
            );
        }

        String email = request.getEmail().trim();

        SecurityUser user = repository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Invalid email or password"
                        )
                );

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
        }

        if (!"SECURITY".equalsIgnoreCase(user.getRole())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized as security staff"
            );
        }

        return new SecurityLoginResponse(
                user.getId(),
                user.getEmail(),
                user.getRole(),
                "Login successful"
        );
    }
}
