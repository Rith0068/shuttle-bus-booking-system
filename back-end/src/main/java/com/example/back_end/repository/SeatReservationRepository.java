package com.example.back_end.repository;

import com.example.back_end.model.SeatReservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SeatReservationRepository
        extends JpaRepository<SeatReservation, Long> {
}