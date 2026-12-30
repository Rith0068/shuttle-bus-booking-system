package com.example.back_end.service;

import com.example.back_end.model.Trip;
import java.util.List;

public interface TripService {

    Trip createTrip(Trip trip);

    List<Trip> getAllTrips();

    Trip getTripById(Long id);

    Trip updateTrip(Long id, Trip trip);

    void deleteTrip(Long id);
}