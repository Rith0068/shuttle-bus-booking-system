package com.example.back_end.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.back_end.entity.Location;

public interface LocationRepository extends JpaRepository <Location, Long> {
    
}
