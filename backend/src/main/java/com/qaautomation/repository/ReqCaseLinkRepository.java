package com.qaautomation.repository;

import com.qaautomation.entity.ReqCaseLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface ReqCaseLinkRepository extends JpaRepository<ReqCaseLink, UUID> {
    
    List<ReqCaseLink> findByRequirementId(UUID requirementId);
    
    List<ReqCaseLink> findByTestCaseId(UUID testCaseId);
    
    void deleteByRequirementIdAndTestCaseId(UUID requirementId, UUID testCaseId);
}
