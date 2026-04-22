package com.qaautomation.entity;

import com.qaautomation.entity.enums.ArtifactStatus;
import com.qaautomation.entity.enums.PriorityLevel;
import com.qaautomation.entity.enums.RequirementType;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "requirements")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Requirement {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "project_id", nullable = false)
    private UUID projectId;
    
    @Column(nullable = false)
    private String title;
    
    private String description;
    
    @Column(name = "req_type", nullable = false)
    @Enumerated(EnumType.STRING)
    private RequirementType reqType = RequirementType.functional;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PriorityLevel priority = PriorityLevel.p1;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ArtifactStatus status = ArtifactStatus.draft;
    
    @Column(name = "source_ref")
    private String sourceRef;
    
    @Column(name = "testability_score")
    private Integer testabilityScore;
    
    @Column(name = "risk_indicators")
    private List<String> riskIndicators;
    
    private List<String> tags;
    
    @Column(name = "selected_for_generation")
    private Boolean selectedForGeneration;
    
    @Column(name = "clarification_source_id")
    private UUID clarificationSourceId;
    
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();
    
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", insertable = false, updatable = false)
    private Project project;
}
