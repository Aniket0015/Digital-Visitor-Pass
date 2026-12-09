
package com.vistor.backend.config;

import com.vistor.backend.model.SecurityUser;
import com.vistor.backend.repository.SecurityUserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class SecurityAdminInitializer implements ApplicationRunner {

    private final SecurityUserRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.security-admin.email}")
    private String adminEmail;

    @Value("${app.security-admin.password}")
    private String adminPassword;

    public SecurityAdminInitializer(
            SecurityUserRepository repository,
            PasswordEncoder passwordEncoder) {

        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        if (repository.findByEmail(adminEmail.trim()).isPresent()) {
            System.out.println("Security Admin account already exists.");
            return;
        }

        SecurityUser admin = new SecurityUser();

        admin.setEmail(adminEmail.trim());
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole("SECURITY");

        repository.save(admin);

        System.out.println("Security Admin account created successfully.");
    }
}
