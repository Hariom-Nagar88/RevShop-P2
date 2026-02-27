package com.revshop.service;
import com.revshop.dto.response.NotificationResponse;
import java.util.List;
public interface NotificationService {
    List<NotificationResponse> getUserNotifications(Long userId);
    long getUnreadCount(Long userId);
    void markAllAsRead(Long userId);
    void createNotification(Long userId, String message);
}
