package com.qaautomation.entity;

import com.qaautomation.entity.enums.DomainTemplate;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "projects")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Project {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(nullable = false)
    private String name;
    
    private String description;
    
    @Column(name = "org_id", nullable = false)
    private UUID orgId;
    
    @Column(name = "created_by", nullable = false)
    private UUID createdBy;
    
    @Column(name = "domain_template", nullable = false)
    @Enumerated(EnumType.STRING)
    private DomainTemplate domainTemplate = DomainTemplate.web;
    
    @Column(name = "test_stack")
    private String testStack;
    
    @Column(name = "enabled_modules", columnDefinition = "jsonb")
    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, Object> enabledModules;
    
    @Column(name = "needs_reapproval")
    private Boolean needsReapproval;
    
    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "org_id", insertable = false, updatable = false)
    private Organization organization;
}
