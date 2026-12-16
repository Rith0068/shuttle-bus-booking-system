package com.example.back_end.controller;

import com.example.back_end.model.SeatReservation;
import com.example.back_end.service.SeatReservationService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seat-reservations")
@CrossOrigin(origins = "*")
public class SeatReservationController {

    private final SeatReservationService seatReservationService;

    public SeatReservationController(
            SeatReservationService seatReservationService) {
        this.seatReservationService = seatReservationService;
    }

    // CREATE
    @PostMapping
    public ResponseEntity<SeatReservation> createSeatReservation(
            @RequestBody SeatReservation seatReservation) {

        return new ResponseEntity<>(
                seatReservationService.createSeatReservation(seatReservation),
                HttpStatus.CREATED
        );
    }

    // READ ALL
    @GetMapping
    public ResponseEntity<List<SeatReservation>> getAllSeatReservations() {
        return ResponseEntity.ok(
                seatReservationService.getAllSeatReservations()
        );
    }

    // READ BY ID
    @GetMapping("/{id}")
    public ResponseEntity<SeatReservation> getSeatReservationById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                seatReservationService.getSeatReservationById(id)
        );
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<SeatReservation> updateSeatReservation(
            @PathVariable Long id,
            @RequestBody SeatReservation seatReservation) {

        return ResponseEntity.ok(
                seatReservationService.updateSeatReservation(id, seatReservation)
        );
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSeatReservation(
            @PathVariable Long id) {

        seatReservationService.deleteSeatReservation(id);

        return ResponseEntity.noContent().build();
    }
}