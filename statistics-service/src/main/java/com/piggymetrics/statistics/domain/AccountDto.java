package com.piggymetrics.statistics.domain;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class AccountDto {
    private String username;
    private String email;
    private BigDecimal savingGoal;
    private List<ItemDto> incomes = new ArrayList<>();
    private List<ItemDto> expenses = new ArrayList<>();

    public AccountDto() {}

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public BigDecimal getSavingGoal() { return savingGoal; }
    public void setSavingGoal(BigDecimal savingGoal) { this.savingGoal = savingGoal; }

    public List<ItemDto> getIncomes() { return incomes; }
    public void setIncomes(List<ItemDto> incomes) { this.incomes = incomes; }

    public List<ItemDto> getExpenses() { return expenses; }
    public void setExpenses(List<ItemDto> expenses) { this.expenses = expenses; }
}
