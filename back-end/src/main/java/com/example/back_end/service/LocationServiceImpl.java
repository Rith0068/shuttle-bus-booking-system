package com.example.back_end.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.back_end.model.Location;
import com.example.back_end.repository.LocationRepository;

@Service
public class LocationServiceImpl implements LocationService {
    private final LocationRepository locationRepository;
    
    public LocationServiceImpl(LocationRepository locationRepository) {
        this.locationRepository = locationRepository;
    }

    // get location
    @Override
    public List<Location> getAllLocation() {
        return locationRepository.findAll();
    }

    // get location by ID
    @Override
    public Location getLocationById(Long id) {
        return locationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Location not found with id: " + id));
    }

    // create location
    @Override
    public Location createLocation(Location location) {
        return locationRepository.save(location);
    }

    // update location
    @Override
    public Location updateLocation(Long id, Location location) {

        Location existingLocation = getLocationById(id);

        existingLocation.setName(location.getName());
        existingLocation.setAddress(location.getAddress());

        return locationRepository.save(existingLocation);
    }

    // delete location
    @Override
    public void deleteLocation(Long id) {
        Location location = getLocationById(id);
        locationRepository.delete(location);
    }
}
