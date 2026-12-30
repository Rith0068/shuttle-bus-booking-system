package com.example.back_end.repository;

import com.example.back_end.model.SeatReservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;

@Repository
public interface SeatReservationRepository
        extends JpaRepository<SeatReservation, Long> {
    @Query("select count(reservation) from SeatReservation reservation where reservation.trip.id = :tripId")
    long countForTrip(@Param("tripId") Long tripId);
}
