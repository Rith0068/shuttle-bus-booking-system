package com.example.back_end.repository;

import com.example.back_end.model.Buse;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;

@Repository
public interface BuseRepository extends JpaRepository<Buse, Long> {
    
}
