package com.example.back_end.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.back_end.model.Seat;
import com.example.back_end.repository.SeatRepository;

@Service
public class SeatServiceImpl implements SeatService{
    private final SeatRepository repository;

    public SeatServiceImpl(SeatRepository repository){
        this.repository = repository;
    }

    @Override
    public List<Seat> getAllSeats(){
        return repository.findAll();
    }
}
