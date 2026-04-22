package com.qaautomation.repository;

import com.qaautomation.entity.Clarification;
import com.qaautomation.entity.enums.ClarificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface ClarificationRepository extends JpaRepository<Clarification, UUID> {
    
    List<Clarification> findByProjectId(UUID projectId);
    
    List<Clarification> findByProjectIdAndStatus(UUID projectId, ClarificationStatus status);
    
    List<Clarification> findByAssigneeUserId(UUID userId);
    
    long countByProjectIdAndStatus(UUID projectId, ClarificationStatus status);
}
