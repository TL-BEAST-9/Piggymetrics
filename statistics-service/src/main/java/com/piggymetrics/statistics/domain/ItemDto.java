package com.piggymetrics.statistics.domain;

import java.math.BigDecimal;

public class ItemDto {
    private String title;
    private BigDecimal amount;
    private String category;

    public ItemDto() {}

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
}
