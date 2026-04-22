package com.qaautomation.repository;

import com.qaautomation.entity.AcceptanceCriteria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface AcceptanceCriteriaRepository extends JpaRepository<AcceptanceCriteria, UUID> {
    
    List<AcceptanceCriteria> findByProjectId(UUID projectId);
    
    List<AcceptanceCriteria> findByRequirementId(UUID requirementId);
    
    long countByProjectId(UUID projectId);
}
