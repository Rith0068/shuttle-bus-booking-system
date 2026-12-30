package com.example.back_end.service;

import com.example.back_end.model.Trip;
import com.example.back_end.repository.TripRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TripServiceImpl implements TripService {

    private final TripRepository tripRepository;

    public TripServiceImpl(TripRepository tripRepository) {
        this.tripRepository = tripRepository;
    }

    @Override
    public Trip createTrip(Trip trip) {
        return tripRepository.save(trip);
    }

    @Override
    public List<Trip> getAllTrips() {
        return tripRepository.findAll();
    }

    @Override
    public Trip getTripById(Long id) {
        return tripRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Trip not found"));
    }

    @Override
    public Trip updateTrip(Long id, Trip trip) {
        Trip existingTrip = getTripById(id);

        existingTrip.setRoute(trip.getRoute());
        existingTrip.setBus(trip.getBus());
        existingTrip.setDepartureTime(trip.getDepartureTime());
        existingTrip.setArrivalTime(trip.getArrivalTime());
        existingTrip.setPrice(trip.getPrice());
        existingTrip.setStatus(trip.getStatus());

        return tripRepository.save(existingTrip);
    }

    @Override
    public void deleteTrip(Long id) {
        Trip trip = getTripById(id);
        tripRepository.delete(trip);
    }
}