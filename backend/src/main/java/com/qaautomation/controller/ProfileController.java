package com.qaautomation.controller;

import com.qaautomation.entity.Profile;
import com.qaautomation.repository.ProfileRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/profiles")
@RequiredArgsConstructor
@Tag(name = "Profiles", description = "User profile endpoints")
public class ProfileController {
    
    private final ProfileRepository profileRepository;
    
    @GetMapping("/user/{userId}")
    @Operation(summary = "Get profile by user ID")
    public ResponseEntity<Profile> getByUserId(@PathVariable UUID userId) {
        return profileRepository.findByUserId(userId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/search")
    @Operation(summary = "Search profiles by name or username")
    public ResponseEntity<List<Profile>> search(@RequestParam String term) {
        return ResponseEntity.ok(profileRepository.searchByNameOrUsername(term));
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "Update a profile")
    public ResponseEntity<Profile> update(@PathVariable UUID id, @RequestBody Profile profile) {
        return profileRepository.findById(id)
            .map(existing -> {
                existing.setDisplayName(profile.getDisplayName());
                existing.setUsername(profile.getUsername());
                return ResponseEntity.ok(profileRepository.save(existing));
            })
            .orElse(ResponseEntity.notFound().build());
    }
}
