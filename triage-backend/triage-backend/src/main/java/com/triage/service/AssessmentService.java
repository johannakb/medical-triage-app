package com.triage.service;

import com.triage.model.AssessmentResponse;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Determines the care recommendation based on the patient's total triage score.
 *
 * Score ranges:
 *  5–7  → Chat
 *  8–11 → Nurse
 * 12–15 → Doctor
 */
@Service
public class AssessmentService {

    private final SchedulingService schedulingService;

    public AssessmentService(SchedulingService schedulingService) {
        this.schedulingService = schedulingService;
    }

    public AssessmentResponse assess(int score) {
        String recommendation = determineRecommendation(score);
        List<String> availableSlots = schedulingService.getAvailableSlots();
        return new AssessmentResponse(recommendation, availableSlots);
    }

    String determineRecommendation(int score) {
        if (score >= 5 && score <= 7) {
            return "Chat";
        } else if (score <= 11) {
            return "Nurse";
        } else {
            return "Doctor";
        }
    }
}
