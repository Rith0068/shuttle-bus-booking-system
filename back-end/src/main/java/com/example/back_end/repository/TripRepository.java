package com.example.back_end.repository;

import com.example.back_end.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface TripRepository extends JpaRepository<Trip, Long> {
    long countByStatus(String status);

    List<Trip> findTop3ByStatusAndDepartureTimeAfterOrderByDepartureTimeAsc(
            String status, LocalDateTime departureTime);

}
