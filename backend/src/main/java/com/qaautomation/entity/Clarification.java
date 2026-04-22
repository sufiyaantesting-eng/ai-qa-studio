package com.qaautomation.entity;

import com.qaautomation.entity.enums.ClarificationStatus;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "clarifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Clarification {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "project_id", nullable = false)
    private UUID projectId;
    
    @Column(nullable = false)
    private String question;
    
    private String answer;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ClarificationStatus status = ClarificationStatus.open;
    
    @Column(name = "module_tag")
    private String moduleTag;
    
    @Column(name = "is_optional")
    private Boolean isOptional;
    
    @Column(name = "assignee_user_id")
    private UUID assigneeUserId;
    
    @Column(name = "closed_at")
    private OffsetDateTime closedAt;
    
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();
    
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", insertable = false, updatable = false)
    private Project project;
}
