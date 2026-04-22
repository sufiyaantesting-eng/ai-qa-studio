package com.qaautomation.controller;

import com.qaautomation.entity.Requirement;
import com.qaautomation.repository.RequirementRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/requirements")
@RequiredArgsConstructor
@Tag(name = "Requirements", description = "Requirement management endpoints")
public class RequirementController {
    
    private final RequirementRepository requirementRepository;
    
    @GetMapping("/project/{projectId}")
    @Operation(summary = "Get all requirements for a project")
    public ResponseEntity<List<Requirement>> getByProject(@PathVariable UUID projectId) {
        return ResponseEntity.ok(requirementRepository.findByProjectId(projectId));
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get requirement by ID")
    public ResponseEntity<Requirement> getById(@PathVariable UUID id) {
        return requirementRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @Operation(summary = "Create a requirement")
    public ResponseEntity<Requirement> create(@RequestBody Requirement requirement) {
        return ResponseEntity.ok(requirementRepository.save(requirement));
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "Update a requirement")
    public ResponseEntity<Requirement> update(@PathVariable UUID id, @RequestBody Requirement requirement) {
        return requirementRepository.findById(id)
            .map(existing -> {
                requirement.setId(id);
                return ResponseEntity.ok(requirementRepository.save(requirement));
            })
            .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a requirement")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        if (requirementRepository.existsById(id)) {
            requirementRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
