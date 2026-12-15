package com.example.back_end.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "passengers")
public class Passenger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "seat_id", nullable = false)
    private Long seatId;

    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    @Column(name = "phone", nullable = false, length = 20)
    private String phone;

    @Column(name = "booking_id", nullable = false)
    private Long bookingId;

    @Column(name = "email", length = 150)
    private String email;


    // Getters

    public Long getId() {
        return id;
    }

    public Long getSeatId() {
        return seatId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getPhone() {
        return phone;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public String getEmail() {
        return email;
    }


    // Setters

    public void setId(Long id) {
        this.id = id;
    }

    public void setSeatId(Long seatId) {
        this.seatId = seatId;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
