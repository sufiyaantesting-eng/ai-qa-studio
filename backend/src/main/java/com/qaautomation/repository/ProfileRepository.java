package com.qaautomation.repository;

import com.qaautomation.entity.Profile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProfileRepository extends JpaRepository<Profile, UUID> {
    
    Optional<Profile> findByUserId(UUID userId);
    
    Optional<Profile> findByUsernameIgnoreCase(String username);
    
    @Query("SELECT p FROM Profile p WHERE LOWER(p.username) LIKE LOWER(CONCAT('%', :term, '%')) OR LOWER(p.displayName) LIKE LOWER(CONCAT('%', :term, '%'))")
    List<Profile> searchByNameOrUsername(String term);
}
