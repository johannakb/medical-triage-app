package com.triage.model;

import jakarta.validation.constraints.NotBlank;

public record BookingRequest(
        @NotBlank(message = "Slot is required")
        String slot,

        @NotBlank(message = "Recommendation is required")
        String recommendation
) {}
