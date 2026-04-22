package com.qaautomation.repository;

import com.qaautomation.entity.StrategyDoc;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface StrategyDocRepository extends JpaRepository<StrategyDoc, UUID> {
    
    Optional<StrategyDoc> findByProjectId(UUID projectId);
}
