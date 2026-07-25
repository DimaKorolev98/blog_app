package com.example.blog_app.controller;

import com.example.blog_app.dto.CommentRequest;
import com.example.blog_app.dto.CommentResponse;
import com.example.blog_app.model.Comment;
import com.example.blog_app.service.CommentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    // Добавить комментарий (только авторизованные)
    @PostMapping("/{postId}")
    public ResponseEntity<?> addComment(@PathVariable Long postId,
                                        @Valid @RequestBody CommentRequest request,
                                        @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Comment comment = commentService.addComment(postId, request, userDetails.getUsername());
            return ResponseEntity.ok(CommentResponse.fromComment(comment));
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Получить комментарии к посту (доступно всем)
    @GetMapping("/{postId}")
    public ResponseEntity<?> getComments(@PathVariable Long postId) {
        try {
            List<Comment> comments = commentService.getPostComments(postId);
            List<CommentResponse> response = comments.stream()
                    .map(CommentResponse::fromComment)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Редактировать комментарий (только автор)
    @PutMapping("/{commentId}")
    public ResponseEntity<?> editComment(@PathVariable Long commentId,
                                         @Valid @RequestBody CommentRequest request,
                                         @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Comment comment = commentService.editComment(commentId, request.getContent(), 
                                                        userDetails.getUsername());
            return ResponseEntity.ok(CommentResponse.fromComment(comment));
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Удалить комментарий (только автор)
    @DeleteMapping("/{commentId}")
    public ResponseEntity<?> deleteComment(@PathVariable Long commentId,
                                           @AuthenticationPrincipal UserDetails userDetails) {
        try {
            commentService.deleteComment(commentId, userDetails.getUsername());
            Map<String, String> response = new HashMap<>();
            response.put("message", "Comment deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}