package com.example.back_end.repository;

import com.example.back_end.model.Bus;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;

@Repository
public interface BusRepository extends JpaRepository<Bus, Long> {
    long countByStatusIn(Collection<Bus.busStatus> statuses);
}
