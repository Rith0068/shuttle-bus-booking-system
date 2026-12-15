package com.example.back_end.service;

import  com.example.back_end.model.Bus;
import  com.example.back_end.repository.BusRepository;
import  com.example.back_end.service.BusService;

import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class BusServiceImpl implements BusService{
    private final BusRepository repository;

    public BusServiceImpl(BusRepository repository){
        this.repository = repository;
    }

    @Override
    public List<Bus> getAllBuse(){
        return repository.findAll();
    }

}
