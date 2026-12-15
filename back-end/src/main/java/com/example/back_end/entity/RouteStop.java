package com.example.back_end.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity 
@Table (name = "route_stops")
public class RouteStop {
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne (fetch = FetchType.LAZY)
    @JoinColumn (name = "route_id")
    private Route route;

    @ManyToOne (fetch = FetchType.LAZY)
    @JoinColumn (name = "location_id")
    private Location location;

    private Integer stopOrder;

    public Long getId() {
        return id;
    }
    public Route getRoute() {
        return route;
    }
    public Location getLocation() {
        return location;
    }
    public Integer getStopOrder() {
        return stopOrder;
    }

    public void setId(Long id) {
        this.id = id;
    }
    public void setRoute(Route route) {
        this.route = route;
    }
    public void setLocation(Location location) {
        this.location = location;
    }
    public void setStopOrder(Integer stopOrder) {
        this.stopOrder = stopOrder;
    }
}
