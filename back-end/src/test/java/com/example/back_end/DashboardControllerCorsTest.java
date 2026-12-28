package com.example.back_end;

import com.example.back_end.controller.DashboardController;
import com.example.back_end.dto.DashboardResponse;
import com.example.back_end.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import org.springframework.web.context.WebApplicationContext;

import java.util.List;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.webAppContextSetup;

@SpringJUnitWebConfig(DashboardControllerCorsTest.MvcConfig.class)
class DashboardControllerCorsTest {
    private static final String FRONTEND_ORIGIN = "http://localhost:3001";

    @Autowired
    private WebApplicationContext context;

    @Test
    void dashboardGetAllowsConfiguredFrontendOrigin() throws Exception {
        MockMvc mvc = webAppContextSetup(context).build();

        mvc.perform(get("/api/admin/dashboard").header("Origin", FRONTEND_ORIGIN))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", FRONTEND_ORIGIN));
    }

    @Test
    void dashboardPreflightAllowsGetFromConfiguredFrontendOrigin() throws Exception {
        MockMvc mvc = webAppContextSetup(context).build();

        mvc.perform(options("/api/admin/dashboard")
                        .header("Origin", FRONTEND_ORIGIN)
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "accept"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", FRONTEND_ORIGIN))
                .andExpect(header().string("Access-Control-Allow-Methods", org.hamcrest.Matchers.containsString("GET")));
    }

    @Configuration
    @EnableWebMvc
    static class MvcConfig {
        @Bean
        DashboardService dashboardService() {
            DashboardService service = mock(DashboardService.class);
            when(service.getDashboard()).thenReturn(new DashboardResponse(0, 0, 0, 0, List.of()));
            return service;
        }

        @Bean
        DashboardController dashboardController(DashboardService dashboardService) {
            return new DashboardController(dashboardService);
        }
    }
}
