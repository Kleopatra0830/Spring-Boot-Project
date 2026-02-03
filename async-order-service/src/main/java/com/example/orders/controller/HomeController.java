package com.example.orders.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HomeController {

    @GetMapping("/")
    public ResponseEntity<Map<String, Object>> home() {
        return ResponseEntity.ok(Map.of(
            "service", "async-order-service",
            "status", "running",
            "api", "/api/orders",
            "docs", "See README.md or RUN.md for API examples"
        ));
    }
}
