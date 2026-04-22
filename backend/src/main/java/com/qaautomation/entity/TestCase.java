package com.qaautomation.entity;

import com.qaautomation.entity.enums.CaseType;
import com.qaautomation.entity.enums.PriorityLevel;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "test_cases")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TestCase {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "project_id", nullable = false)
    private UUID projectId;
    
    @Column(nullable = false)
    private String title;
    
    @Column(name = "case_type", nullable = false)
    @Enumerated(EnumType.STRING)
    private CaseType caseType = CaseType.manual;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PriorityLevel priority = PriorityLevel.p1;
    
    private String preconditions;
    
    @Column(name = "steps_md")
    private String stepsMd;
    
    @Column(name = "expected_result")
    private String expectedResult;
    
    @Column(name = "bdd_gherkin")
    private String bddGherkin;
    
    private String suite;
    
    private List<String> labels;
    
    private String provenance;
    
    @Column(name = "approval_status")
    private String approvalStatus;
    
    private Boolean archived;
    
    @Column(name = "scenario_group_id")
    private UUID scenarioGroupId;
    
    @Column(name = "modified_at")
    private OffsetDateTime modifiedAt;
    
    @Column(name = "regenerated_at")
    private OffsetDateTime regeneratedAt;
    
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();
    
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", insertable = false, updatable = false)
    private Project project;
}
