package com.example.blog_app.repo;


import com.example.blog_app.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByUsername(String username);
    
    Optional<User> findByEmail(String email);
    
    Boolean existsByUsername(String username);
    
    Boolean existsByEmail(String email);
    
    @Query("SELECT u FROM User u JOIN u.subscribers s WHERE s.subscriber.id = :userId")
    List<User> findSubscribers(@Param("userId") Long userId);
    
    @Query("SELECT u FROM User u JOIN u.subscriptions s WHERE s.subscribedTo.id = :userId")
    List<User> findSubscribedUsers(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(s) > 0 FROM Subscription s WHERE s.subscriber.id = :subscriberId " +
           "AND s.subscribedTo.id = :subscribedToId")
    Boolean isSubscribedTo(@Param("subscriberId") Long subscriberId, 
                          @Param("subscribedToId") Long subscribedToId);
    
    @Query("SELECT u FROM User u WHERE LOWER(u.username) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(u.email) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    List<User> searchUsers(@Param("searchTerm") String searchTerm);
}