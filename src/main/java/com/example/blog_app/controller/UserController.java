package com.example.blog_app.controller;

import com.example.blog_app.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {
    @Autowired
    private UserService userService;
    
    @PostMapping("/subscribe/{username}")
    public ResponseEntity<?> subscribe(@PathVariable String username,
                                       @AuthenticationPrincipal UserDetails userDetails) {
        try {
            userService.subscribe(userDetails.getUsername(), username);
            return ResponseEntity.ok(Map.of("message", "Subscribed successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @DeleteMapping("/unsubscribe/{username}")
    public ResponseEntity<?> unsubscribe(@PathVariable String username,
                                        @AuthenticationPrincipal UserDetails userDetails) {
        try {
            userService.unsubscribe(userDetails.getUsername(), username);
            return ResponseEntity.ok(Map.of("message", "Unsubscribed successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}