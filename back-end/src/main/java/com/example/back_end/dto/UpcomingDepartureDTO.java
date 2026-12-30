package com.example.back_end.dto;

import java.time.LocalDateTime;

public record UpcomingDepartureDTO(
        Long tripId,
        String routeName,
        String busCode,
        LocalDateTime departureTime,
        long seatsBooked,
        Integer totalSeats,
        String status) {
}
