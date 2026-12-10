package com.example.back_end.service;

import  com.example.back_end.model.Buse;
import  com.example.back_end.repository.BuseRepository;
import  com.example.back_end.service.BuseService;

import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class BuseServiceImpl implements BuseService{
    private final BuseRepository repository;

    public BuseServiceImpl(BuseRepository repository){
        this.repository = repository;
    }

    @Override
    public List<Buse> getAllBuse(){
        return repository.findAll();
    }

}
