package com.qaautomation.controller;

import com.qaautomation.entity.Clarification;
import com.qaautomation.entity.enums.ClarificationStatus;
import com.qaautomation.repository.ClarificationRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/clarifications")
@RequiredArgsConstructor
@Tag(name = "Clarifications", description = "Clarification management endpoints")
public class ClarificationController {
    
    private final ClarificationRepository clarificationRepository;
    
    @GetMapping("/project/{projectId}")
    @Operation(summary = "Get all clarifications for a project")
    public ResponseEntity<List<Clarification>> getByProject(@PathVariable UUID projectId) {
        return ResponseEntity.ok(clarificationRepository.findByProjectId(projectId));
    }
    
    @GetMapping("/project/{projectId}/status/{status}")
    @Operation(summary = "Get clarifications by status")
    public ResponseEntity<List<Clarification>> getByStatus(
            @PathVariable UUID projectId,
            @PathVariable ClarificationStatus status) {
        return ResponseEntity.ok(clarificationRepository.findByProjectIdAndStatus(projectId, status));
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get clarification by ID")
    public ResponseEntity<Clarification> getById(@PathVariable UUID id) {
        return clarificationRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @Operation(summary = "Create a clarification")
    public ResponseEntity<Clarification> create(@RequestBody Clarification clarification) {
        return ResponseEntity.ok(clarificationRepository.save(clarification));
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "Update a clarification")
    public ResponseEntity<Clarification> update(@PathVariable UUID id, @RequestBody Clarification clarification) {
        return clarificationRepository.findById(id)
            .map(existing -> {
                clarification.setId(id);
                clarification.setUpdatedAt(OffsetDateTime.now());
                return ResponseEntity.ok(clarificationRepository.save(clarification));
            })
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PatchMapping("/{id}/answer")
    @Operation(summary = "Answer a clarification")
    public ResponseEntity<Clarification> answer(
            @PathVariable UUID id,
            @RequestBody String answer) {
        return clarificationRepository.findById(id)
            .map(clarification -> {
                clarification.setAnswer(answer);
                clarification.setStatus(ClarificationStatus.answered);
                clarification.setUpdatedAt(OffsetDateTime.now());
                return ResponseEntity.ok(clarificationRepository.save(clarification));
            })
            .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a clarification")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        if (clarificationRepository.existsById(id)) {
            clarificationRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
