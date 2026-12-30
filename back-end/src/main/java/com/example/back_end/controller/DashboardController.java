package com.example.back_end.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.back_end.dto.DashboardResponse;
import com.example.back_end.service.DashboardService;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(
        origins = "http://localhost:3000",
        methods = { org.springframework.web.bind.annotation.RequestMethod.GET,
                org.springframework.web.bind.annotation.RequestMethod.OPTIONS },
        allowedHeaders = { "Accept", "Authorization", "Content-Type" },
        maxAge = 3600)
public class DashboardController {

    private final DashboardService dashboardService;

    // Constructor injection
    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard")
    public DashboardResponse getDashboard() {
        return dashboardService.getDashboard();
    }
}
