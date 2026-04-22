package com.qaautomation.repository;

import com.qaautomation.entity.ChangeImpactEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface ChangeImpactEventRepository extends JpaRepository<ChangeImpactEvent, UUID> {
    
    List<ChangeImpactEvent> findByProjectId(UUID projectId);
    
    List<ChangeImpactEvent> findByProjectIdAndStatus(UUID projectId, String status);
}
