package com.qaautomation.repository;

import com.qaautomation.entity.ProjectMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface ProjectMetricRepository extends JpaRepository<ProjectMetric, UUID> {
    
    List<ProjectMetric> findByProjectId(UUID projectId);
    
    List<ProjectMetric> findByProjectIdAndMetricType(UUID projectId, String metricType);
}
