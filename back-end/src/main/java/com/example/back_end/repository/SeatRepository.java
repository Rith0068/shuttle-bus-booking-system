package com.example.back_end.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.back_end.model.Seat;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long>{
    
}
