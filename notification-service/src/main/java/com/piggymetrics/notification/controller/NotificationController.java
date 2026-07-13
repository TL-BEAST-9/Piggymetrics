package com.piggymetrics.notification.controller;

import com.piggymetrics.notification.domain.NotificationLog;
import com.piggymetrics.notification.repository.NotificationLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    @Autowired
    private NotificationLogRepository repository;

    @PostMapping("/trigger")
    public NotificationLog triggerNotification(@RequestBody Map<String, Object> payload) {
        String username = (String) payload.get("username");
        String message = (String) payload.get("message");
        
        NotificationLog log = new NotificationLog(username, message, LocalDateTime.now());
        return repository.save(log);
    }

    @GetMapping("/{username}")
    public List<NotificationLog> getNotifications(@PathVariable String username) {
        return repository.findByUsernameOrderByTimestampDesc(username);
    }
}
