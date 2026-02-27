package com.revshop.service.impl;

import com.revshop.dto.response.NotificationResponse;
import com.revshop.entity.*;
import com.revshop.repository.*;
import com.revshop.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Override
    public List<NotificationResponse> getUserNotifications(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return notificationRepository.findByUserOrderByCreatedAtDesc(user).stream()
            .map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public long getUnreadCount(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return notificationRepository.countByUserAndIsReadFalse(user);
    }

    @Override
    public void markAllAsRead(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        List<Notification> notifications = notificationRepository.findByUserAndIsReadFalse(user);
        notifications.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(notifications);
    }

    @Override
    public void createNotification(Long userId, String message) {
        userRepository.findById(userId).ifPresent(user ->
            notificationRepository.save(Notification.builder().user(user).message(message).build()));
    }

    private NotificationResponse toResponse(Notification n) {
        return NotificationResponse.builder()
            .id(n.getId()).message(n.getMessage()).isRead(n.getIsRead()).createdAt(n.getCreatedAt())
            .build();
    }
}
