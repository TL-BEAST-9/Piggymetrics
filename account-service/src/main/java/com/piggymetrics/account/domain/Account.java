package com.piggymetrics.account.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "accounts")
public class Account {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    private String email;

    private BigDecimal savingGoal = BigDecimal.ZERO;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "account_incomes", joinColumns = @JoinColumn(name = "account_id"))
    private List<Item> incomes = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "account_expenses", joinColumns = @JoinColumn(name = "account_id"))
    private List<Item> expenses = new ArrayList<>();

    private String note;

    public Account() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public BigDecimal getSavingGoal() { return savingGoal; }
    public void setSavingGoal(BigDecimal savingGoal) { this.savingGoal = savingGoal; }

    public List<Item> getIncomes() { return incomes; }
    public void setIncomes(List<Item> incomes) { this.incomes = incomes; }

    public List<Item> getExpenses() { return expenses; }
    public void setExpenses(List<Item> expenses) { this.expenses = expenses; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
