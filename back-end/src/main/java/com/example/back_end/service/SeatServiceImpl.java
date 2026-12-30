package com.example.back_end.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.back_end.model.Seat;
import com.example.back_end.repository.SeatRepository;

@Service
public class SeatServiceImpl implements SeatService {
    private final SeatRepository repository;

    public SeatServiceImpl(SeatRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<Seat> getAllSeats() {
        return repository.findAll();
    }

    @Override
    public Seat getSeatById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Seat not found with id: " + id));
    }

    @Override
    public Seat createSeat(Seat seat) {
        if (seat.getStatus() == null) {
            seat.setStatus(Seat.SeatStatus.AVAILABLE);
        }
        if (seat.getSeatType() == null) {
            seat.setSeatType(Seat.SeatType.STANDARD);
        }
        return repository.save(seat);
    }

    @Override
    public Seat updateSeat(Long id, Seat seat) {
        Seat existingSeat = getSeatById(id);

        if (seat.getBus() != null) {
            existingSeat.setBus(seat.getBus());
        }
        if (seat.getSeatNumber() != null) {
            existingSeat.setSeatNumber(seat.getSeatNumber());
        }
        if (seat.getStatus() != null) {
            existingSeat.setStatus(seat.getStatus());
        }
        if (seat.getSeatType() != null) {
            existingSeat.setSeatType(seat.getSeatType());
        }
        if (seat.getSeatRow() != null) {
            existingSeat.setSeatRow(seat.getSeatRow());
        }
        if (seat.getSeatColumn() != null) {
            existingSeat.setSeatColumn(seat.getSeatColumn());
        }

        return repository.save(existingSeat);
    }

    @Override
    public void deleteSeat(Long id) {
        Seat seat = getSeatById(id);
        repository.delete(seat);
    }
}
