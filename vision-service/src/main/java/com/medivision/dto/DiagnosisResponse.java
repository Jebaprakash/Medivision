package com.medivision.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Response DTO returned by the /analyze endpoint.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DiagnosisResponse {

    /** Detected medical condition name */
    private String condition;

    /** AI confidence score between 0.0 and 1.0 */
    @JsonProperty("confidence_score")
    private double confidenceScore;

    /** Severity level: mild | moderate | severe */
    private String severity;

    /** List of recommended precautions */
    private List<String> precautions;

    /**
     * Flag set to true when confidence_score < 0.60.
     * Frontend should show a prominent warning in this case.
     */
    @JsonProperty("low_confidence")
    private boolean lowConfidence;
}
