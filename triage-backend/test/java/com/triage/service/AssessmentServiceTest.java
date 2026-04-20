package com.triage.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

class AssessmentServiceTest {

    private AssessmentService assessmentService;

    @BeforeEach
    void setUp() {
        assessmentService = new AssessmentService(new SchedulingService());
    }

    @ParameterizedTest(name = "score {0} → Chat")
    @ValueSource(ints = {5, 6, 7})
    @DisplayName("scores 5–7 recommend Chat")
    void chatRecommendation(int score) {
        assertThat(assessmentService.determineRecommendation(score)).isEqualTo("Chat");
    }

    @ParameterizedTest(name = "score {0} → Nurse")
    @ValueSource(ints = {8, 9, 10, 11})
    @DisplayName("scores 8–11 recommend Nurse")
    void nurseRecommendation(int score) {
        assertThat(assessmentService.determineRecommendation(score)).isEqualTo("Nurse");
    }

    @ParameterizedTest(name = "score {0} → Doctor")
    @ValueSource(ints = {12, 13, 14, 15})
    @DisplayName("scores 12–15 recommend Doctor")
    void doctorRecommendation(int score) {
        assertThat(assessmentService.determineRecommendation(score)).isEqualTo("Doctor");
    }

    @Test
    @DisplayName("assess() returns both recommendation and available slots")
    void assessReturnsFullResponse() {
        var response = assessmentService.assess(10);
        assertThat(response.recommendation()).isEqualTo("Nurse");
        assertThat(response.availableSlots()).isNotNull();
    }
}
