package com.example.back_end.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.back_end.model.Bus;
import com.example.back_end.service.BusService;

@RestController
@RequestMapping("/api/buss")
public class BusController {
    private final BusService service;

    public BusController(BusService service){
        this.service = service;
    }

    @GetMapping
    public List<Bus> getAllBuse(){
        return service.getAllBuse();
    }
}
