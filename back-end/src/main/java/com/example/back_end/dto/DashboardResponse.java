package com.example.back_end.dto;

import java.util.List;

public record DashboardResponse(
        long totalBookings,
        long scheduledTrips,
        long activeBuses,
        long totalLocations,
        List<UpcomingDepartureDTO> upcomingDepartures) {
}
