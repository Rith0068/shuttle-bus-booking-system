package com.example.back_end.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.back_end.model.Passenger;
import com.example.back_end.repository.PassengerRepository;

@Service
public class PassengerServiceImpl implements PassengerService {

    private final PassengerRepository passengerRepository;

    public PassengerServiceImpl(PassengerRepository passengerRepository) {
        this.passengerRepository = passengerRepository;
    }

    // Create Passenger
    @Override
    public Passenger createPassenger(Passenger passenger) {
        return passengerRepository.save(passenger);
    }

    // Get All Passengers
    @Override
    public List<Passenger> getAllPassengers() {
        return passengerRepository.findAll();
    }

    // Get Passenger By ID
    @Override
    public Passenger getPassengerById(Long id) {
        return passengerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Passenger not found with id: " + id));
    }

    // Update Passenger
    @Override
    public Passenger updatePassenger(Long id, Passenger passenger) {

        Passenger existingPassenger = getPassengerById(id);

        existingPassenger.setSeatId(passenger.getSeatId());
        existingPassenger.setFullName(passenger.getFullName());
        existingPassenger.setPhone(passenger.getPhone());
        existingPassenger.setBookingId(passenger.getBookingId());
        existingPassenger.setEmail(passenger.getEmail());

        return passengerRepository.save(existingPassenger);
    }

    // Delete Passenger
    @Override
    public void deletePassenger(Long id) {
        Passenger passenger = getPassengerById(id);
        passengerRepository.delete(passenger);
    }
}