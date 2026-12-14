package com.example.back_end.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;


import java.util.List;

import com.example.back_end.model.Bus;
import com.example.back_end.service.BusService;

@RestController
@RequestMapping("/api/buses")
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
