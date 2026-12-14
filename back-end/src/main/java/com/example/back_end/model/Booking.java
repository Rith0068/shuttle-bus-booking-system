package com.example.back_end.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(name = "total_amount", precision = 10, scale = 2)
    private BigDecimal total_amount;

    public enum BookingStatus {
        PENDING,
        CONFIRMED,
        CANCELLED,
        COMPLETED
    }

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BookingStatus status;

    @Column(name = "created_at")
    private LocalDateTime created_at;

    @Column(name = "booking_reference", unique = true)
    private String booking_reference;

    @Column(name = "payment_method")
    private String payment_method;

    public enum PaymentStatus {
        PENDING,
        PAID,
        FAILED,
        REFUNDED
    }

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status")
    private PaymentStatus payment_status;

    @Column(name = "updated_at")
    private LocalDateTime updated_at;


    // Getters

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getTripId() {
        return tripId;
    }

    public BigDecimal getTotalAmount() {
        return total_amount;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return created_at;
    }

    public String getBookingReference() {
        return booking_reference;
    }

    public String getPaymentMethod() {
        return payment_method;
    }

    public PaymentStatus getPaymentStatus() {
        return payment_status;
    }

    public LocalDateTime getUpdatedAt() {
        return updated_at;
    }


    // Setters

    public void setId(Long id) {
        this.id = id;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public void setTripId(Long tripId) {
        this.tripId = tripId;
    }

    public void setTotalAmount(BigDecimal total_amount) {
        this.total_amount = total_amount;
    }

    public void setStatus(BookingStatus status) {
        this.status = status;
    }

    public void setCreatedAt(LocalDateTime created_at) {
        this.created_at = created_at;
    }

    public void setBookingReference(String booking_reference) {
        this.booking_reference = booking_reference;
    }

    public void setPaymentMethod(String payment_method) {
        this.payment_method = payment_method;
    }

    public void setPaymentStatus(PaymentStatus payment_status) {
        this.payment_status = payment_status;
    }

    public void setUpdatedAt(LocalDateTime updated_at) {
        this.updated_at = updated_at;
    }
}