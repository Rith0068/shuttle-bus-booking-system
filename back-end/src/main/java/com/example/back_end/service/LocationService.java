package com.example.back_end.service;

import java.util.List;

import com.example.back_end.model.Location;

public interface LocationService {
    // get location
    List<Location> getAllLocation();
    // create location
    Location createLocation(Location location);
    // get location by id
    Location getLocationById(Long id);
    // update location
    Location updateLocation(Long id, Location location);
    // delete location
    void deleteLocation(Long id);
}
