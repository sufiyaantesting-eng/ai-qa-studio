package com.qaautomation.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "change_impact_events")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChangeImpactEvent {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "project_id", nullable = false)
    private UUID projectId;
    
    @Column(name = "source_file_id")
    private UUID sourceFileId;
    
    @Column(name = "change_type", nullable = false)
    private String changeType;
    
    @Column(nullable = false)
    private String status = "pending";
    
    @Column(name = "affected_requirements")
    private List<String> affectedRequirements;
    
    @Column(name = "affected_test_cases")
    private List<String> affectedTestCases;
    
    @Column(name = "reviewed_by")
    private UUID reviewedBy;
    
    @Column(name = "reviewed_at")
    private OffsetDateTime reviewedAt;
    
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", insertable = false, updatable = false)
    private Project project;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_file_id", insertable = false, updatable = false)
    private SourceFile sourceFile;
}
