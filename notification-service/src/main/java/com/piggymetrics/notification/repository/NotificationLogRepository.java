package com.piggymetrics.notification.repository;

import com.piggymetrics.notification.domain.NotificationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationLogRepository extends JpaRepository<NotificationLog, Long> {
    List<NotificationLog> findByUsernameOrderByTimestampDesc(String username);
}
