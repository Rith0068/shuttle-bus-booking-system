package com.example.back_end.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.back_end.model.Bus;
import com.example.back_end.service.BusService;

@RestController
@RequestMapping("/api/buses")
@CrossOrigin(origins = "*")
public class BusController {
    private final BusService service;

    public BusController(BusService service) {
        this.service = service;
    }

    // Get All Buses
    @GetMapping
    public ResponseEntity<List<Bus>> getAllBuse() {
        return ResponseEntity.ok(service.getAllBuse());
    }

    // Get Bus By ID
    @GetMapping("/{id}")
    public ResponseEntity<Bus> getBusById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getBusById(id));
    }

    // Create Bus
    @PostMapping
    public ResponseEntity<Bus> createBus(@RequestBody Bus bus) {
        Bus newBus = service.createBus(bus);
        return new ResponseEntity<>(newBus, HttpStatus.CREATED);
    }

    // Update Bus
    @PutMapping("/{id}")
    public ResponseEntity<Bus> updateBus(@PathVariable Long id, @RequestBody Bus bus) {
        return ResponseEntity.ok(service.updateBus(id, bus));
    }

    // Delete Bus
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteBus(@PathVariable Long id) {
        service.deleteBus(id);
        return ResponseEntity.ok("Bus deleted successfully");
    }
}
