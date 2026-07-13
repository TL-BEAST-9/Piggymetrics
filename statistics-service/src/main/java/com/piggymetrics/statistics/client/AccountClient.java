package com.piggymetrics.statistics.client;

import com.piggymetrics.statistics.domain.AccountDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "account-service")
public interface AccountClient {
    @GetMapping("/accounts/{username}")
    AccountDto getAccount(@PathVariable("username") String username);
}
