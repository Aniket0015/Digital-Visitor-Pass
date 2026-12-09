
package com.vistor.backend.dto;

public class SecurityLoginResponse {

    private Long id;
    private String email;
    private String role;
    private String message;

    public SecurityLoginResponse(
            Long id, String email, String role, String message) {
        this.id = id;
        this.email = email;
        this.role = role;
        this.message = message;
    }

    public Long getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public String getMessage() {
        return message;
    }
}
