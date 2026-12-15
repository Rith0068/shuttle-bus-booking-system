package com.example.back_end.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name="seats")
public class Seat {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name="bus_id", nullable=false)
    private Buse bus_id;

    @Column(name="seat_number", nullable=false, length=10)
    private String seat_number;

    public enum SeatStatus{
        AVAILABLE,
        UNAVAILABLE,
        MAINTENANCE,
        IN_SERVICE
    }
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SeatStatus status;

    public enum SeatType {
        STANDARD,
        VIP,
        BUSINESS,
        SLEEPER
    }
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SeatType seatType;

    @Column(name="seat_row", nullable=false)
    private Integer seat_row;

    @Column(name="seat_column", nullable=false)
    private Integer seat_column;

    public Long getId(){
        return id;
    }

    public Buse getBus(){
        return bus_id;
    }

    public String getSeatNumber(){
        return seat_number;
    }

    public SeatStatus getStatus(){
        return status;
    }

    public SeatType getSeatType(){
        return seatType;
    }

    public Integer getSeatRow(){
        return seat_row;
    }

    public Integer getSeatColumn(){
        return seat_column;
    }

    public void setBus(Buse bus_id) {
        this.bus_id = bus_id;
    }

    public void setSeatNumber(String seat_number) {
        this.seat_number = seat_number;
    }

    public void setStatus(SeatStatus status) {
        this.status = status;
    }

    public void setSeatType(SeatType seatType) {
        this.seatType = seatType;
    }

    public void setSeatRow(Integer seat_row) {
        this.seat_row = seat_row;
    }

    public void setSeatColumn(Integer seat_column) {
        this.seat_column = seat_column;
    }
}
