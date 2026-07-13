package com.piggymetrics.account.controller;

import com.piggymetrics.account.client.NotificationClient;
import com.piggymetrics.account.domain.Account;
import com.piggymetrics.account.domain.Item;
import com.piggymetrics.account.repository.AccountRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/accounts")
public class AccountController {

    @Autowired
    private AccountRepository repository;

    @Autowired
    private NotificationClient notificationClient;

    @GetMapping("/{username}")
    public Account getOrCreateAccount(@PathVariable String username) {
        return repository.findByUsername(username)
                .orElseGet(() -> {
                    Account account = new Account();
                    account.setUsername(username);
                    account.setEmail(username + "@demo.com");
                    account.setSavingGoal(BigDecimal.valueOf(1000));
                    return repository.save(account);
                });
    }

    @PutMapping("/{username}")
    public Account saveAccount(@PathVariable String username, @RequestBody Account accountUpdates) {
        Account account = repository.findByUsername(username)
                .orElseGet(() -> {
                    Account a = new Account();
                    a.setUsername(username);
                    return a;
                });

        account.setEmail(accountUpdates.getEmail());
        account.setSavingGoal(accountUpdates.getSavingGoal());
        account.setIncomes(accountUpdates.getIncomes());
        account.setExpenses(accountUpdates.getExpenses());
        account.setNote(accountUpdates.getNote());

        Account saved = repository.save(account);

        // Check if expenses exceed saving goals or total income, and notify if so
        BigDecimal totalIncome = account.getIncomes().stream()
                .map(Item::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalExpense = account.getExpenses().stream()
                .map(Item::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (totalExpense.compareTo(totalIncome) > 0) {
            triggerNotification(username, "Warning: Total expenses (" + totalExpense + ") exceed total income (" + totalIncome + ")!");
        }

        BigDecimal netSavings = totalIncome.subtract(totalExpense);
        if (netSavings.compareTo(BigDecimal.ZERO) > 0 && netSavings.compareTo(account.getSavingGoal()) < 0) {
            triggerNotification(username, "Alert: Net savings of " + netSavings + " is below your savings goal of " + account.getSavingGoal() + ".");
        }

        return saved;
    }

    private void triggerNotification(String username, String message) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("username", username);
            payload.put("message", message);
            notificationClient.triggerNotification(payload);
        } catch (Exception e) {
            // Fault tolerance: log warning but do not crash the Account service update
            System.err.println("Failed to contact Notification Service: " + e.getMessage());
        }
    }
}
