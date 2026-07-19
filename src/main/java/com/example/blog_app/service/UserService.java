package com.example.blog_app.service;



import com.example.blog_app.model.Subscription;
import com.example.blog_app.model.User;
import com.example.blog_app.repo.SubscriptionRepository;
import com.example.blog_app.repo.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final SubscriptionRepository subscriptionRepository;

    public UserService(UserRepository userRepository,
                       SubscriptionRepository subscriptionRepository) {
        this.userRepository = userRepository;
        this.subscriptionRepository = subscriptionRepository;
    }

    public void subscribe(String subscriberUsername, String targetUsername) {
        User subscriber = userRepository.findByUsername(subscriberUsername)
                .orElseThrow(() -> new RuntimeException("Subscriber not found"));

        User target = userRepository.findByUsername(targetUsername)
                .orElseThrow(() -> new RuntimeException("Target user not found"));

        if (subscriber.getId().equals(target.getId())) {
            throw new RuntimeException("Cannot subscribe to yourself");
        }

        if (subscriptionRepository.existsBySubscriberAndSubscribedTo(subscriber, target)) {
            throw new RuntimeException("Already subscribed to this user");
        }

        Subscription subscription = new Subscription(subscriber, target);
        subscriptionRepository.save(subscription);
    }

    public void unsubscribe(String subscriberUsername, String targetUsername) {
        User subscriber = userRepository.findByUsername(subscriberUsername)
                .orElseThrow(() -> new RuntimeException("Subscriber not found"));

        User target = userRepository.findByUsername(targetUsername)
                .orElseThrow(() -> new RuntimeException("Target user not found"));

        subscriptionRepository.deleteBySubscriberAndSubscribedTo(
                subscriber.getId(), target.getId()
        );
    }

    public List<User> getSubscribers(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return userRepository.findSubscribers(user.getId());
    }

    public List<User> getSubscriptions(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return userRepository.findSubscribedUsers(user.getId());
    }

    public User getUserProfile(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}