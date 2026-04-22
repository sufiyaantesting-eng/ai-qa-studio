package com.qaautomation.repository;

import com.qaautomation.entity.Assumption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface AssumptionRepository extends JpaRepository<Assumption, UUID> {
    
    List<Assumption> findByProjectId(UUID projectId);
    
    List<Assumption> findByProjectIdAndValidatedTrue(UUID projectId);
    
    long countByProjectId(UUID projectId);
}
