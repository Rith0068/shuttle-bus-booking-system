package com.example.back_end.service;

import com.example.back_end.model.SeatReservation;
import java.util.List;

public interface SeatReservationService {

    SeatReservation createSeatReservation(SeatReservation seatReservation);

    List<SeatReservation> getAllSeatReservations();

    SeatReservation getSeatReservationById(Long id);

    SeatReservation updateSeatReservation(Long id, SeatReservation seatReservation);

    void deleteSeatReservation(Long id);
}