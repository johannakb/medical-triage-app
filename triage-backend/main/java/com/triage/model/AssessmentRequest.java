package com.triage.model;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record AssessmentRequest(
        @Min(value = 5, message = "Score must be at least 5")
        @Max(value = 15, message = "Score must be at most 15")
        int score
) {}
