package com.example.back_end.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.back_end.model.Location;
import com.example.back_end.model.Route;
import com.example.back_end.repository.LocationRepository;
import com.example.back_end.repository.RouteRepository;

@Service
public class RouteServiceImpl implements RouteService {
    private final RouteRepository repository;
    private final LocationRepository locationRepository;

    public RouteServiceImpl(RouteRepository repository, LocationRepository locationRepository) {
        this.repository = repository;
        this.locationRepository = locationRepository;
    }

    @Override
    public List<Route> getAllRoutes() {
        return repository.findAll();
    }

    @Override
    public Route getRouteById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Route not found with id: " + id));
    }

    @Override
    public Route createRoute(Route route) {
        // The incoming route carries only start/end location ids (from the JSON body),
        // so we look up the real managed Location entities before saving.
        resolveLocations(route);
        return repository.save(route);
    }

    @Override
    public Route updateRoute(Long id, Route route) {
        Route existingRoute = getRouteById(id);

        if (route.getName() != null) {
            existingRoute.setName(route.getName());
        }
        if (route.getStartLocation() != null && route.getStartLocation().getId() != null) {
            existingRoute.setStartLocation(findLocation(route.getStartLocation().getId()));
        }
        if (route.getEndLocation() != null && route.getEndLocation().getId() != null) {
            existingRoute.setEndLocation(findLocation(route.getEndLocation().getId()));
        }

        return repository.save(existingRoute);
    }

    @Override
    public void deleteRoute(Long id) {
        Route route = getRouteById(id);
        repository.delete(route);
    }

    private void resolveLocations(Route route) {
        if (route.getStartLocation() != null && route.getStartLocation().getId() != null) {
            route.setStartLocation(findLocation(route.getStartLocation().getId()));
        }
        if (route.getEndLocation() != null && route.getEndLocation().getId() != null) {
            route.setEndLocation(findLocation(route.getEndLocation().getId()));
        }
    }

    private Location findLocation(Long id) {
        return locationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Location not found with id: " + id));
    }
}