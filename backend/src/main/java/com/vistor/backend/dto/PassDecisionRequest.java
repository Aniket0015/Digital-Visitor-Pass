package com.vistor.backend.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Payload for Staff approval/rejection or Security gate check-in/out actions.
 */
public class PassDecisionRequest {

    @NotBlank(message = "Staff or security operator name is required")
    private String actorName;

    private String reason;

    public String getActorName() {
        return actorName;
    }

    public void setActorName(String actorName) {
        this.actorName = actorName;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
