package com.example.back_end.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;


import java.util.List;

import com.example.back_end.model.Buse;
import com.example.back_end.service.BuseService;

@RestController
@RequestMapping("/api/buses")
public class BuseController {
    private final BuseService service;

    public BuseController(BuseService service){
        this.service = service;
    }

    @GetMapping
    public List<Buse> getAllBuse(){
        return service.getAllBuse();
    }
}
