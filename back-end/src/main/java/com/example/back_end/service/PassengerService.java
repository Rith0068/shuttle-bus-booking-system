package com.example.back_end.service;

import java.util.List;

import com.example.back_end.model.Passenger;

public interface PassengerService {

    // Create Passenger
    Passenger createPassenger(Passenger passenger);

    // Get All Passengers
    List<Passenger> getAllPassengers();

    // Get Passenger By ID
    Passenger getPassengerById(Long id);

    // Update Passenger
    Passenger updatePassenger(Long id, Passenger passenger);

    // Delete Passenger
    void deletePassenger(Long id);
}