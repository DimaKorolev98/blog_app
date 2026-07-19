package com.example.blog_app.repo;


import com.example.blog_app.model.Subscription;
import com.example.blog_app.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    
    List<Subscription> findBySubscriber(User subscriber);
    
    List<Subscription> findBySubscribedTo(User subscribedTo);
    
    Boolean existsBySubscriberAndSubscribedTo(User subscriber, User subscribedTo);

    @Modifying
    @Transactional
    @Query("DELETE FROM Subscription s WHERE s.subscriber.id = :subscriberId " +
            "AND s.subscribedTo.id = :subscribedToId")
    void deleteBySubscriberAndSubscribedTo(@Param("subscriberId") Long subscriberId,
                                           @Param("subscribedToId") Long subscribedToId);

    @Query("SELECT COUNT(s) FROM Subscription s WHERE s.subscribedTo.id = :userId")
    Long countSubscribers(@Param("userId") Long userId);

    @Query("SELECT COUNT(s) FROM Subscription s WHERE s.subscriber.id = :userId")
    Long countSubscriptions(@Param("userId") Long userId);
}