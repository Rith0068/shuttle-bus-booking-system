package com.example.back_end.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.back_end.model.User;
import com.example.back_end.model.User.UserRole;
import com.example.back_end.repository.UserRepository;

@Service
public class UserServiceImpl implements UserService {
    private final UserRepository repository;

    public UserServiceImpl(UserRepository repository) {
        this.repository = repository;
    }

    // Get All Users
    @Override
    public List<User> getAllUser() {
        return repository.findAll();
    }

    // Create User
    @Override
    public User createUser(User user) {
        if (user.getRole() == null) {
            user.setRole(UserRole.USER);
        }
        if (user.getCreatedAt() == null || user.getCreatedAt().isBlank()) {
            user.setCreatedAt(LocalDateTime.now().toString());
        }
        return repository.save(user);
    }

    // Get User By ID
    @Override
    public User getUserById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    // Update User
    @Override
    public User updateUser(Long id, User user) {
        User existingUser = getUserById(id);

        if (user.getFullName() != null) {
            existingUser.setFullName(user.getFullName());
        }
        if (user.getEmail() != null) {
            existingUser.setEmail(user.getEmail());
        }
        if (user.getPasswordHash() != null && !user.getPasswordHash().isBlank()) {
            existingUser.setPasswordHash(user.getPasswordHash());
        }
        if (user.getPhone() != null) {
            existingUser.setPhone(user.getPhone());
        }
        if (user.getRole() != null) {
            existingUser.setRole(user.getRole());
        }
        existingUser.setUpdatedAt(LocalDateTime.now().toString());

        return repository.save(existingUser);
    }

    // Delete User
    @Override
    public void deleteUser(Long id) {
        User user = getUserById(id);
        repository.delete(user);
    }
}
