package com.vistor.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * Payload submitted when a visitor applies for a college entry pass.
 */
public class VisitorApplyRequest {

    @NotBlank(message = "Visitor name is required")
    private String name;

    @NotBlank(message = "Visitor email is required")
    @Email(message = "Please enter a valid email address")
    private String email;

    private String phone;

    @NotBlank(message = "Host / Staff member name is required")
    private String hostName;

    private Long destinationBuildingId;

    @NotBlank(message = "Purpose of visit is required")
    private String purpose;

    @NotBlank(message = "Visit date is required")
    private String date;

    private String timeSlot;

    private String idProofType;

    private String idProofNumber;

    private String vehicleNumber;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getHostName() {
        return hostName;
    }

    public void setHostName(String hostName) {
        this.hostName = hostName;
    }

    public Long getDestinationBuildingId() {
        return destinationBuildingId;
    }

    public void setDestinationBuildingId(Long destinationBuildingId) {
        this.destinationBuildingId = destinationBuildingId;
    }

    public String getPurpose() {
        return purpose;
    }

    public void setPurpose(String purpose) {
        this.purpose = purpose;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public String getTimeSlot() {
        return timeSlot;
    }

    public void setTimeSlot(String timeSlot) {
        this.timeSlot = timeSlot;
    }

    public String getIdProofType() {
        return idProofType;
    }

    public void setIdProofType(String idProofType) {
        this.idProofType = idProofType;
    }

    public String getIdProofNumber() {
        return idProofNumber;
    }

    public void setIdProofNumber(String idProofNumber) {
        this.idProofNumber = idProofNumber;
    }

    public String getVehicleNumber() {
        return vehicleNumber;
    }

    public void setVehicleNumber(String vehicleNumber) {
        this.vehicleNumber = vehicleNumber;
    }
}
