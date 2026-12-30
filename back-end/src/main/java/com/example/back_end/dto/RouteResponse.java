package com.example.back_end.dto;

public record RouteResponse(
    Long id,
    String name,
    Long startLocationId,
    String startLocationName,
    Long endLocationId,
    String endLocationName
) {}
