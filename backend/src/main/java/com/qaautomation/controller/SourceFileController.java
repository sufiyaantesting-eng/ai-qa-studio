package com.qaautomation.controller;

import com.qaautomation.entity.SourceFile;
import com.qaautomation.repository.SourceFileRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/source-files")
@RequiredArgsConstructor
@Tag(name = "Source Files", description = "Source file management endpoints")
public class SourceFileController {
    
    private final SourceFileRepository sourceFileRepository;
    
    @GetMapping("/project/{projectId}")
    @Operation(summary = "Get all source files for a project")
    public ResponseEntity<List<SourceFile>> getByProject(@PathVariable UUID projectId) {
        return ResponseEntity.ok(sourceFileRepository.findByProjectId(projectId));
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get source file by ID")
    public ResponseEntity<SourceFile> getById(@PathVariable UUID id) {
        return sourceFileRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @Operation(summary = "Create a source file record")
    public ResponseEntity<SourceFile> create(@RequestBody SourceFile sourceFile) {
        return ResponseEntity.ok(sourceFileRepository.save(sourceFile));
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a source file")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        if (sourceFileRepository.existsById(id)) {
            sourceFileRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
