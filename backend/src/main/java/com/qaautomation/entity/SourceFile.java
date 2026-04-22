package com.qaautomation.entity;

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
@Table(name = "source_files")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SourceFile {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "project_id", nullable = false)
    private UUID projectId;
    
    @Column(nullable = false)
    private String filename;
    
    @Column(name = "storage_path", nullable = false)
    private String storagePath;
    
    @Column(name = "file_type")
    private String fileType;
    
    @Column(name = "source_type")
    private String sourceType;
    
    @Column(name = "analysis_status")
    private String analysisStatus;
    
    @Column(name = "parsed_content", columnDefinition = "jsonb")
    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, Object> parsedContent;
    
    @Column(nullable = false)
    private Integer version = 1;
    
    @Column(name = "uploaded_by", nullable = false)
    private UUID uploadedBy;
    
    @Column(name = "indexed_at")
    private OffsetDateTime indexedAt;
    
    @Column(name = "uploaded_at", nullable = false)
    private OffsetDateTime uploadedAt = OffsetDateTime.now();
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", insertable = false, updatable = false)
    private Project project;
}
