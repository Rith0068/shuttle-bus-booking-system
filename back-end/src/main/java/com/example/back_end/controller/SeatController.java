package com.example.back_end.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.back_end.model.Seat;
import com.example.back_end.service.SeatService;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/api/seats")
public class SeatController {
    private final SeatService service;

    public SeatController(SeatService service){
        this.service = service;
    }

    @GetMapping
    public List<Seat> getAllSeats(){
        return service.getAllSeats();
    }
}
