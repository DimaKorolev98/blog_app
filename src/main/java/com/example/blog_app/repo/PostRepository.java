package com.example.blog_app.repo;


import com.example.blog_app.model.Post;
import com.example.blog_app.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {
    
    List<Post> findByIsPrivateFalseAndIsHiddenFalseOrderByCreatedAtDesc();
    
    Page<Post> findByIsPrivateFalseAndIsHiddenFalseOrderByCreatedAtDesc(Pageable pageable);
    
    List<Post> findByAuthorInAndIsPrivateFalseOrderByCreatedAtDesc(List<User> authors);
    
    @Query("SELECT p FROM Post p JOIN p.tags t WHERE t.name = :tagName " +
           "AND p.isPrivate = false AND p.isHidden = false ORDER BY p.createdAt DESC")
    List<Post> findByTagsNameOrderByCreatedAtDesc(@Param("tagName") String tagName);
    
    List<Post> findByAuthorOrderByCreatedAtDesc(User author);
    
    @Query("SELECT p FROM Post p WHERE p.author.id = :userId " +
           "AND (p.isPrivate = false OR :currentUserId = p.author.id)")
    List<Post> findVisiblePostsByUser(@Param("userId") Long userId, 
                                     @Param("currentUserId") Long currentUserId);
    
    @Query("SELECT p FROM Post p WHERE p.isHidden = true AND p.author.id = :userId")
    List<Post> findHiddenPostsByUser(@Param("userId") Long userId);
    
    @Query("SELECT p FROM Post p WHERE " +
           "LOWER(p.title) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(p.content) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    List<Post> searchPosts(@Param("searchTerm") String searchTerm);
    
    @Query("SELECT DISTINCT t.name FROM Post p JOIN p.tags t WHERE p.isPrivate = false")
    List<String> findAllPublicTags();
}