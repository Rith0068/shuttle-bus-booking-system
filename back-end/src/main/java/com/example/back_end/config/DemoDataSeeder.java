package com.example.back_end.config;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.example.back_end.model.Bus;
import com.example.back_end.model.Location;
import com.example.back_end.model.Route;
import com.example.back_end.model.Seat;
import com.example.back_end.model.Trip;
import com.example.back_end.repository.BusRepository;
import com.example.back_end.repository.LocationRepository;
import com.example.back_end.repository.RouteRepository;
import com.example.back_end.repository.SeatRepository;
import com.example.back_end.repository.TripRepository;

/** Seeds demo routes, buses, seats and trips when the database is empty. */
@Component
public class DemoDataSeeder implements CommandLineRunner {

    private static final int SEED_DAYS = 30;

    private final LocationRepository locationRepo;
    private final RouteRepository routeRepo;
    private final BusRepository busRepo;
    private final SeatRepository seatRepo;
    private final TripRepository tripRepo;

    public DemoDataSeeder(
            LocationRepository locationRepo,
            RouteRepository routeRepo,
            BusRepository busRepo,
            SeatRepository seatRepo,
            TripRepository tripRepo) {
        this.locationRepo = locationRepo;
        this.routeRepo = routeRepo;
        this.busRepo = busRepo;
        this.seatRepo = seatRepo;
        this.tripRepo = tripRepo;
    }

    @Override
    public void run(String... args) {
        if (locationRepo.count() > 0 || tripRepo.count() > 0) return;

        Map<String, Location> cities = Map.of(
                "pp", saveLocation("Phnom Penh", "Central bus station"),
                "sr", saveLocation("Siem Reap", "City bus station"),
                "sv", saveLocation("Sihanoukville", "City bus station"),
                "kp", saveLocation("Kampot", "City bus station"),
                "bb", saveLocation("Battambang", "City bus station"));

        List<RouteInfo> routes = new ArrayList<>();
        addRoutePair(routes, cities.get("pp"), cities.get("sr"), 330, 12);
        addRoutePair(routes, cities.get("pp"), cities.get("sv"), 240, 9);
        addRoutePair(routes, cities.get("pp"), cities.get("kp"), 180, 7);
        addRoutePair(routes, cities.get("bb"), cities.get("pp"), 330, 11);
        addRoutePair(routes, cities.get("bb"), cities.get("sr"), 210, 8);
        addRoutePair(routes, cities.get("kp"), cities.get("sv"), 90, 5);

        Bus express = saveBus("SwiftRide Express", Bus.BusType.STANDARD, 32, "2A-1001", Seat.SeatType.STANDARD);
        Bus comfort = saveBus("SwiftRide Comfort", Bus.BusType.VIP, 24, "2A-1002", Seat.SeatType.VIP);
        Bus economy = saveBus("SwiftRide Economy", Bus.BusType.STANDARD, 18, "2A-1003", Seat.SeatType.STANDARD);
        Bus night = saveBus("SwiftRide Night", Bus.BusType.SLEEPER, 20, "2A-1004", Seat.SeatType.SLEEPER);

        List<Service> services = List.of(
                new Service(express, 7 * 60, 1.0, 0),
                new Service(comfort, 9 * 60, 1.25, 0),
                new Service(economy, 13 * 60, 0.85, 15),
                new Service(night, 21 * 60, 1.4, 0));

        List<Trip> trips = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int day = 0; day < SEED_DAYS; day++) {
            LocalDate date = today.plusDays(day);
            for (RouteInfo route : routes) {
                for (Service service : services) {
                    trips.add(createTrip(route, service, date));
                }
            }
        }
        tripRepo.saveAll(trips);
    }

    private Location saveLocation(String name, String address) {
        Location location = new Location();
        location.setName(name);
        location.setAddress(address);
        return locationRepo.save(location);
    }

    private void addRoutePair(List<RouteInfo> routes, Location from, Location to, int durationMin, double basePrice) {
        routes.add(new RouteInfo(saveRoute(from, to), durationMin, basePrice));
        routes.add(new RouteInfo(saveRoute(to, from), durationMin, basePrice));
    }

    private Route saveRoute(Location from, Location to) {
        Route route = new Route();
        route.setName(from.getName() + " → " + to.getName());
        route.setStartLocation(from);
        route.setEndLocation(to);
        return routeRepo.save(route);
    }

    private Bus saveBus(String code, Bus.BusType busType, int capacity, String plate, Seat.SeatType seatType) {
        Bus bus = new Bus();
        bus.setBusCode(code);
        bus.setBusType(busType);
        bus.setCapacity(capacity);
        bus.setPlateNumber(plate);
        bus.setStatus(Bus.busStatus.AVAILABLE);
        Bus saved = busRepo.save(bus);

        List<Seat> seats = new ArrayList<>();
        for (int i = 0; i < capacity; i++) {
            Seat seat = new Seat();
            seat.setBus(saved);
            seat.setSeatNumber((i / 4 + 1) + String.valueOf((char) ('A' + i % 4)));
            seat.setSeatRow(i / 4 + 1);
            seat.setSeatColumn(i % 4 + 1);
            seat.setStatus(Seat.SeatStatus.AVAILABLE);
            seat.setSeatType(seatType);
            seats.add(seat);
        }
        seatRepo.saveAll(seats);
        return saved;
    }

    private Trip createTrip(RouteInfo route, Service service, LocalDate date) {
        LocalDateTime departure = LocalDateTime.of(
                date, LocalTime.of(service.departMin() / 60, service.departMin() % 60));
        Trip trip = new Trip();
        trip.setRoute(route.route());
        trip.setBus(service.bus());
        trip.setDepartureTime(departure);
        trip.setArrivalTime(departure.plusMinutes(route.durationMin() + service.extraMin()));
        trip.setPrice(BigDecimal.valueOf(Math.round(route.basePrice() * service.priceFactor() * 2) / 2.0));
        trip.setStatus("SCHEDULED");
        return trip;
    }

    private record RouteInfo(Route route, int durationMin, double basePrice) {
    }

    private record Service(Bus bus, int departMin, double priceFactor, int extraMin) {
    }
}
