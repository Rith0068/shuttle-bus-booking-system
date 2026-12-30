package com.example.back_end.service;

import java.util.List;

import com.example.back_end.model.User;

public interface UserService {
    List<User> getAllUser();

    User createUser(User user);

    User getUserById(Long id);

    User updateUser(Long id, User user);

    void deleteUser(Long id);
}
