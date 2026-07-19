package com.example.blog_app.service;




import com.example.blog_app.dto.PostRequest;
import com.example.blog_app.model.Post;
import com.example.blog_app.model.Tag;
import com.example.blog_app.model.User;
import com.example.blog_app.repo.PostRepository;
import com.example.blog_app.repo.TagRepository;
import com.example.blog_app.repo.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class PostService {

    private final PostRepository postRepository;
    private final TagRepository tagRepository;
    private final UserRepository userRepository;

    public PostService(PostRepository postRepository,
                       TagRepository tagRepository,
                       UserRepository userRepository) {
        this.postRepository = postRepository;
        this.tagRepository = tagRepository;
        this.userRepository = userRepository;
    }

    public Post createPost(PostRequest request, String username) {
        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = new Post();
        post.setAuthor(author);
        post.setTitle(request.getTitle());
        post.setContent(request.getContent());
        post.setIsPrivate(request.getIsPrivate() != null ? request.getIsPrivate() : false);
        post.setIsHidden(request.getIsHidden() != null ? request.getIsHidden() : false);
        post.setViewCount(0);
        post.setCreatedAt(LocalDateTime.now());
        post.setUpdatedAt(LocalDateTime.now());

        // Process tags
        if (request.getTags() != null && !request.getTags().isEmpty()) {
            Set<Tag> tags = new HashSet<>();
            for (String tagName : request.getTags()) {
                Tag tag = tagRepository.findByName(tagName)
                        .orElseGet(() -> {
                            Tag newTag = new Tag();
                            newTag.setName(tagName);
                            newTag.setUsageCount(0);
                            return tagRepository.save(newTag);
                        });
                tag.setUsageCount(tag.getUsageCount() + 1);
                tags.add(tag);
            }
            post.setTags(tags);
        }

        return postRepository.save(post);
    }

    public List<Post> getPublicPosts() {
        return postRepository.findByIsPrivateFalseAndIsHiddenFalseOrderByCreatedAtDesc();
    }

    public List<Post> getSubscriptionFeed(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<User> subscriptions = userRepository.findSubscribedUsers(user.getId());
        return postRepository.findByAuthorInAndIsPrivateFalseOrderByCreatedAtDesc(subscriptions);
    }

    public Post getPostById(Long postId, String username) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        // Increment view count
        post.setViewCount(post.getViewCount() + 1);
        postRepository.save(post);

        // Check access for private/hidden posts
        if (post.getIsPrivate() && !post.getAuthor().getUsername().equals(username)) {
            throw new RuntimeException("This post is private");
        }

        if (post.getIsHidden() && !post.getAuthor().getUsername().equals(username)) {
            boolean isSubscribed = userRepository.isSubscribedTo(
                    userRepository.findByUsername(username).get().getId(),
                    post.getAuthor().getId()
            );
            if (!isSubscribed) {
                throw new RuntimeException("You must be subscribed to view this post");
            }
        }

        return post;
    }

    public Post requestHiddenPost(Long postId, String username) {
        User requester = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (!post.getIsHidden()) {
            throw new RuntimeException("Post is not hidden");
        }

        boolean isSubscribed = userRepository.isSubscribedTo(
                requester.getId(), post.getAuthor().getId()
        );

        if (!isSubscribed) {
            throw new RuntimeException("You must be subscribed to request hidden posts");
        }

        return post;
    }

    public Post editPost(Long postId, PostRequest request, String username) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (!post.getAuthor().getUsername().equals(username)) {
            throw new RuntimeException("You can only edit your own posts");
        }

        post.setTitle(request.getTitle());
        post.setContent(request.getContent());
        post.setUpdatedAt(LocalDateTime.now());

        // Update tags
        if (request.getTags() != null) {
            post.getTags().clear();
            for (String tagName : request.getTags()) {
                Tag tag = tagRepository.findByName(tagName)
                        .orElseGet(() -> {
                            Tag newTag = new Tag();
                            newTag.setName(tagName);
                            return tagRepository.save(newTag);
                        });
                post.addTag(tag);
            }
        }

        return postRepository.save(post);
    }

    public void deletePost(Long postId, String username) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        if (!post.getAuthor().getUsername().equals(username)) {
            throw new RuntimeException("You can only delete your own posts");
        }

        postRepository.delete(post);
    }

    public List<Post> getPostsByTag(String tagName) {
        return postRepository.findByTagsNameOrderByCreatedAtDesc(tagName);
    }

    public List<Post> getUserPosts(String username, String currentUsername) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        return postRepository.findVisiblePostsByUser(user.getId(), currentUser.getId());
    }
}