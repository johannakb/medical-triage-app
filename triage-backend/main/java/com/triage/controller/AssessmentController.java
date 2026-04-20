package com.triage.controller;

import com.triage.model.AssessmentRequest;
import com.triage.model.AssessmentResponse;
import com.triage.service.AssessmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/assessment")
public class AssessmentController {

    private final AssessmentService assessmentService;

    public AssessmentController(AssessmentService assessmentService) {
        this.assessmentService = assessmentService;
    }

    @PostMapping
    public ResponseEntity<AssessmentResponse> assess(@Valid @RequestBody AssessmentRequest request) {
        AssessmentResponse response = assessmentService.assess(request.score());
        return ResponseEntity.ok(response);
    }
}
