package com.qaautomation.controller;

import com.qaautomation.entity.TestCase;
import com.qaautomation.repository.TestCaseRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/test-cases")
@RequiredArgsConstructor
@Tag(name = "Test Cases", description = "Test case management endpoints")
public class TestCaseController {
    
    private final TestCaseRepository testCaseRepository;
    
    @GetMapping("/project/{projectId}")
    @Operation(summary = "Get all test cases for a project")
    public ResponseEntity<List<TestCase>> getByProject(@PathVariable UUID projectId) {
        return ResponseEntity.ok(testCaseRepository.findByProjectId(projectId));
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get test case by ID")
    public ResponseEntity<TestCase> getById(@PathVariable UUID id) {
        return testCaseRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @Operation(summary = "Create a test case")
    public ResponseEntity<TestCase> create(@RequestBody TestCase testCase) {
        return ResponseEntity.ok(testCaseRepository.save(testCase));
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "Update a test case")
    public ResponseEntity<TestCase> update(@PathVariable UUID id, @RequestBody TestCase testCase) {
        return testCaseRepository.findById(id)
            .map(existing -> {
                testCase.setId(id);
                return ResponseEntity.ok(testCaseRepository.save(testCase));
            })
            .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a test case")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        if (testCaseRepository.existsById(id)) {
            testCaseRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
