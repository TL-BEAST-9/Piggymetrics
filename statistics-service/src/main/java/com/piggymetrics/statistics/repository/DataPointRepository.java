package com.piggymetrics.statistics.repository;

import com.piggymetrics.statistics.domain.DataPoint;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DataPointRepository extends JpaRepository<DataPoint, Long> {
    List<DataPoint> findByUsername(String username);
}
