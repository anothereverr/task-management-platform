package com.taskmanager.controller;

import com.taskmanager.dto.KPIResponse;
import com.taskmanager.service.KPIService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/kpis")
public class KPIController {

    private final KPIService kpiService;

    public KPIController(KPIService kpiService) {
        this.kpiService = kpiService;
    }

    @GetMapping("/monthly")
    public ResponseEntity<KPIResponse> getMonthlyKPIs(
            @RequestParam Long userId,
            @RequestParam int year,
            @RequestParam int month) {
        KPIResponse kpis = kpiService.calculateMonthlyKPIs(userId, year, month);
        return ResponseEntity.ok(kpis);
    }

    @GetMapping("/monthly/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<KPIResponse>> getMonthlyKPIsForAllUsers(
            @RequestParam int year,
            @RequestParam int month) {
        List<KPIResponse> kpis = kpiService.calculateMonthlyKPIsForAllUsers(year, month);
        return ResponseEntity.ok(kpis);
    }
}
