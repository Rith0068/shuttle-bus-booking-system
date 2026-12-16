package com.example.back_end.service;

import com.example.back_end.model.SeatReservation;
import com.example.back_end.repository.SeatReservationRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SeatReservationServiceImpl implements SeatReservationService {

    private final SeatReservationRepository seatReservationRepository;

    public SeatReservationServiceImpl(
            SeatReservationRepository seatReservationRepository) {
        this.seatReservationRepository = seatReservationRepository;
    }

    @Override
    public SeatReservation createSeatReservation(SeatReservation seatReservation) {
        return seatReservationRepository.save(seatReservation);
    }

    @Override
    public List<SeatReservation> getAllSeatReservations() {
        return seatReservationRepository.findAll();
    }

    @Override
    public SeatReservation getSeatReservationById(Long id) {
        return seatReservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Seat Reservation not found with id: " + id));
    }

    @Override
    public SeatReservation updateSeatReservation(
            Long id, SeatReservation seatReservation) {

        SeatReservation existing = getSeatReservationById(id);

        existing.setTrip(seatReservation.getTrip());
        existing.setSeat(seatReservation.getSeat());
        existing.setPassenger(seatReservation.getPassenger());
        existing.setReservedAt(seatReservation.getReservedAt());

        return seatReservationRepository.save(existing);
    }

    @Override
    public void deleteSeatReservation(Long id) {
        SeatReservation existing = getSeatReservationById(id);
        seatReservationRepository.delete(existing);
    }
}