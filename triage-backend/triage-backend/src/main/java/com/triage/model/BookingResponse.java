package com.triage.model;

public record BookingResponse(
        String confirmationId,
        String slot,
        String recommendation
) {}
