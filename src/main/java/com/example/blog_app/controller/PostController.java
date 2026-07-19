package com.example.blog_app.controller;

import com.example.blog_app.dto.PostRequest;
import com.example.blog_app.dto.PostResponse;
import com.example.blog_app.model.Post;
import com.example.blog_app.service.PostService;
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
@RequestMapping("/api/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @PostMapping
    public ResponseEntity<PostResponse> createPost(@Valid @RequestBody PostRequest request,
                                                   @AuthenticationPrincipal UserDetails userDetails) {
        Post post = postService.createPost(request, userDetails.getUsername());
        return ResponseEntity.ok(PostResponse.fromPost(post));
    }

    @GetMapping("/public")
    public ResponseEntity<List<PostResponse>> getPublicPosts() {
        List<Post> posts = postService.getPublicPosts();
        List<PostResponse> response = posts.stream()
                .map(PostResponse::fromPost)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/feed")
    public ResponseEntity<List<PostResponse>> getFeed(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<Post> posts = postService.getSubscriptionFeed(userDetails.getUsername());
        List<PostResponse> response = posts.stream()
                .map(PostResponse::fromPost)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{postId}")
    public ResponseEntity<PostResponse> getPost(@PathVariable Long postId,
                                                @AuthenticationPrincipal UserDetails userDetails) {
        Post post = postService.getPostById(postId, userDetails.getUsername());
        return ResponseEntity.ok(PostResponse.fromPost(post));
    }

    @GetMapping("/tag/{tagName}")
    public ResponseEntity<List<PostResponse>> getPostsByTag(@PathVariable String tagName) {
        List<Post> posts = postService.getPostsByTag(tagName);
        List<PostResponse> response = posts.stream()
                .map(PostResponse::fromPost)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/hidden/{postId}")
    public ResponseEntity<?> requestHiddenPost(@PathVariable Long postId,
                                               @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Post post = postService.requestHiddenPost(postId, userDetails.getUsername());
            return ResponseEntity.ok(PostResponse.fromPost(post));
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{postId}")
    public ResponseEntity<PostResponse> editPost(@PathVariable Long postId,
                                                 @Valid @RequestBody PostRequest request,
                                                 @AuthenticationPrincipal UserDetails userDetails) {
        Post post = postService.editPost(postId, request, userDetails.getUsername());
        return ResponseEntity.ok(PostResponse.fromPost(post));
    }

    @DeleteMapping("/{postId}")
    public ResponseEntity<Map<String, String>> deletePost(
            @PathVariable Long postId,
            @AuthenticationPrincipal UserDetails userDetails) {
        postService.deletePost(postId, userDetails.getUsername());

        Map<String, String> response = new HashMap<>();
        response.put("message", "Post deleted successfully");

        return ResponseEntity.ok(response);
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<List<PostResponse>> getUserPosts(
            @PathVariable String username,
            @AuthenticationPrincipal UserDetails userDetails) {
        List<Post> posts = postService.getUserPosts(username, userDetails.getUsername());
        List<PostResponse> response = posts.stream()
                .map(PostResponse::fromPost)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }
}