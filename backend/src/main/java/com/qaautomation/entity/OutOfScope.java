package com.qaautomation.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "out_of_scope")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OutOfScope {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "project_id", nullable = false)
    private UUID projectId;
    
    @Column(nullable = false)
    private String item;
    
    private String reason;
    
    @Column(name = "approved_by")
    private UUID approvedBy;
    
    @Column(name = "source_clarification_id")
    private UUID sourceClarificationId;
    
    @Column(name = "source_requirement_id")
    private UUID sourceRequirementId;
    
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", insertable = false, updatable = false)
    private Project project;
}
