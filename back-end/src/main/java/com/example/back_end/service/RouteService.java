package com.example.back_end.service;

import java.util.List;

import com.example.back_end.model.Route;

public interface RouteService {

    List<Route> getAllRoutes();

    Route getRouteById(Long id);

    Route createRoute(Route route);

    Route updateRoute(Long id, Route route);

    void deleteRoute(Long id);
}