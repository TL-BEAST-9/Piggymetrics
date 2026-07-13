package com.piggymetrics.statistics.controller;

import com.piggymetrics.statistics.client.AccountClient;
import com.piggymetrics.statistics.domain.AccountDto;
import com.piggymetrics.statistics.domain.DataPoint;
import com.piggymetrics.statistics.domain.ItemDto;
import com.piggymetrics.statistics.repository.DataPointRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/statistics")
public class StatisticsController {

    @Autowired
    private AccountClient accountClient;

    @Autowired
    private DataPointRepository dataPointRepository;

    @GetMapping("/{username}")
    @CircuitBreaker(name = "accountServiceCircuitBreaker", fallbackMethod = "getFallbackStatistics")
    public Map<String, Object> getStatistics(@PathVariable String username) {
        AccountDto account = accountClient.getAccount(username);
        
        BigDecimal totalIncome = account.getIncomes().stream()
                .map(ItemDto::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalExpense = account.getExpenses().stream()
                .map(ItemDto::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal netSavings = totalIncome.subtract(totalExpense);

        // Save a new historical data point
        DataPoint dp = new DataPoint(username, LocalDate.now(), totalIncome, totalExpense, netSavings);
        dataPointRepository.save(dp);

        List<DataPoint> history = dataPointRepository.findByUsername(username);

        Map<String, Object> stats = new HashMap<>();
        stats.put("username", username);
        stats.put("totalIncome", totalIncome);
        stats.put("totalExpense", totalExpense);
        stats.put("netSavings", netSavings);
        stats.put("savingGoal", account.getSavingGoal());
        stats.put("history", history);
        stats.put("isFallback", false);

        return stats;
    }

    public Map<String, Object> getFallbackStatistics(String username, Throwable throwable) {
        System.err.println("Circuit Breaker triggered! Reason: " + throwable.getMessage());
        
        List<DataPoint> history = dataPointRepository.findByUsername(username);

        // Calculate averages from history if available
        BigDecimal avgIncome = BigDecimal.ZERO;
        BigDecimal avgExpense = BigDecimal.ZERO;
        BigDecimal avgSavings = BigDecimal.ZERO;
        if (!history.isEmpty()) {
            avgIncome = history.stream().map(DataPoint::getTotalIncome).reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(history.size()), RoundingMode.HALF_UP);
            avgExpense = history.stream().map(DataPoint::getTotalExpense).reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(history.size()), RoundingMode.HALF_UP);
            avgSavings = avgIncome.subtract(avgExpense);
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("username", username);
        stats.put("totalIncome", avgIncome);
        stats.put("totalExpense", avgExpense);
        stats.put("netSavings", avgSavings);
        stats.put("savingGoal", BigDecimal.valueOf(1000)); // Default goal
        stats.put("history", history);
        stats.put("isFallback", true);
        stats.put("fallbackReason", "Account service is currently unavailable. Using cached/historical averages.");

        return stats;
    }
}
