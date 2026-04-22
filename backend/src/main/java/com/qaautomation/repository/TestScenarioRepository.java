package com.qaautomation.repository;

import com.qaautomation.entity.TestScenario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface TestScenarioRepository extends JpaRepository<TestScenario, UUID> {
    
    List<TestScenario> findByProjectId(UUID projectId);
    
    List<TestScenario> findByProjectIdAndCapability(UUID projectId, String capability);
    
    long countByProjectId(UUID projectId);
}
