package com.example.back_end.service;

import com.example.back_end.dto.DashboardResponse;
import com.example.back_end.dto.UpcomingDepartureDTO;
import com.example.back_end.model.Bus;
import com.example.back_end.model.Trip;
import com.example.back_end.repository.BookingRepository;
import com.example.back_end.repository.BusRepository;
import com.example.back_end.repository.LocationRepository;
import com.example.back_end.repository.SeatReservationRepository;
import com.example.back_end.repository.TripRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DashboardService {
    private static final String SCHEDULED_STATUS = "SCHEDULED";

    private final BookingRepository bookingRepository;
    private final TripRepository tripRepository;
    private final BusRepository busRepository;
    private final LocationRepository locationRepository;
    private final SeatReservationRepository seatReservationRepository;

    public DashboardService(
            BookingRepository bookingRepository,
            TripRepository tripRepository,
            BusRepository busRepository,
            LocationRepository locationRepository,
            SeatReservationRepository seatReservationRepository) {
        this.bookingRepository = bookingRepository;
        this.tripRepository = tripRepository;
        this.busRepository = busRepository;
        this.locationRepository = locationRepository;
        this.seatReservationRepository = seatReservationRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {
        List<UpcomingDepartureDTO> departures = tripRepository
                .findTop3ByStatusAndDepartureTimeAfterOrderByDepartureTimeAsc(
                        SCHEDULED_STATUS, LocalDateTime.now())
                .stream()
                .map(this::toUpcomingDeparture)
                .toList();

        return new DashboardResponse(
                bookingRepository.count(),
                tripRepository.countByStatus(SCHEDULED_STATUS),
                busRepository.countByStatusIn(List.of(
                        Bus.busStatus.AVAILABLE,
                        Bus.busStatus.BOOKED,
                        Bus.busStatus.ON_TRIP)),
                locationRepository.count(),
                departures);
    }

    private UpcomingDepartureDTO toUpcomingDeparture(Trip trip) {
        return new UpcomingDepartureDTO(
                trip.getId(),
                trip.getRoute().getName(),
                trip.getBus().getBusCode(),
                trip.getDepartureTime(),
                seatReservationRepository.countForTrip(trip.getId()),
                trip.getBus().getCapacity(),
                trip.getStatus());
    }
}
