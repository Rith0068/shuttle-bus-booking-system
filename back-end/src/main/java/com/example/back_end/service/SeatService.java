package com.example.back_end.service;

import java.util.List;

import com.example.back_end.model.Seat;

public interface SeatService {

    List<Seat> getAllSeats();

    Seat getSeatById(Long id);

    Seat createSeat(Seat seat);

    Seat updateSeat(Long id, Seat seat);

    void deleteSeat(Long id);
}
