package com.qaautomation.repository;

import com.qaautomation.entity.Requirement;
import com.qaautomation.entity.enums.ArtifactStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface RequirementRepository extends JpaRepository<Requirement, UUID> {
    
    List<Requirement> findByProjectId(UUID projectId);
    
    List<Requirement> findByProjectIdAndStatus(UUID projectId, ArtifactStatus status);
    
    List<Requirement> findByProjectIdAndSelectedForGenerationTrue(UUID projectId);
    
    long countByProjectId(UUID projectId);
}
