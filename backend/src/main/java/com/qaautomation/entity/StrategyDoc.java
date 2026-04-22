package com.qaautomation.entity;

import com.qaautomation.entity.enums.ArtifactStatus;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "strategy_docs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class StrategyDoc {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "project_id", nullable = false, unique = true)
    private UUID projectId;
    
    @Column(name = "content_md")
    private String contentMd;
    
    @Column(name = "template_type")
    private String templateType;
    
    @Column(name = "high_risk_modules")
    private List<String> highRiskModules;
    
    @Column(name = "ci_gating_rules_md")
    private String ciGatingRulesMd;
    
    @Column(name = "defect_management_md")
    private String defectManagementMd;
    
    @Column(name = "reporting_cadence_md")
    private String reportingCadenceMd;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ArtifactStatus status = ArtifactStatus.draft;
    
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();
    
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();
    
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", insertable = false, updatable = false)
    private Project project;
}
