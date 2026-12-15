package com.example.back_end.service;

import java.util.List;
import com.example.back_end.repository.UserRepository;

import org.springframework.stereotype.Service;
import  com.example.back_end.model.User;

@Service
public class UserServiceImpl implements UserService{
    private final UserRepository repository;

    public UserServiceImpl(UserRepository repository){
        this.repository = repository;
    }
    
    @Override
    public List<User> getAllUser(){
        return repository.findAll();
    }
}
