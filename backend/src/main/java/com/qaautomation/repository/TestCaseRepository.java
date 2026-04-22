package com.qaautomation.repository;

import com.qaautomation.entity.TestCase;
import com.qaautomation.entity.enums.CaseType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface TestCaseRepository extends JpaRepository<TestCase, UUID> {
    
    List<TestCase> findByProjectId(UUID projectId);
    
    List<TestCase> findByProjectIdAndCaseType(UUID projectId, CaseType caseType);
    
    List<TestCase> findByProjectIdAndArchivedFalse(UUID projectId);
    
    List<TestCase> findBySuite(String suite);
    
    long countByProjectId(UUID projectId);
}
