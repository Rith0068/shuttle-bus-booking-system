package com.example.back_end.service;

import java.util.List;

import com.example.back_end.model.Booking;

public interface BookingService {

    // Create Booking
    Booking createBooking(Booking booking);

    // Get All Bookings
    List<Booking> getAllBookings();

    // Get Booking By ID
    Booking getBookingById(Long id);

    // Update Booking
    Booking updateBooking(Long id, Booking booking);

    // Delete Booking
    void deleteBooking(Long id);
}