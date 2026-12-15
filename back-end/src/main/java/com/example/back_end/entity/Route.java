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
@Table(name = "routes")
public class Route {
    
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @ManyToOne (fetch = FetchType.LAZY)
    @JoinColumn (name = "start_location_id")
    private Location startLocation;
    
    @ManyToOne (fetch = FetchType.LAZY)
    @JoinColumn (name = "end_location_id")
    private Location endLocation;

    public Long getId() {
        return id;
    }
    public String getName() {
        return name;
    }
    public Location getStartLocation() {
        return startLocation;
    }
    public Location getEndLocation() {
        return endLocation;
    }

    public void setId (Long id) {
        this.id = id;
    }
    public void setName (String name) {
        this.name = name;
    }
    public void setStartLocation (Location startLocation) {
        this.startLocation = startLocation;
    }
    public void setEndLocation (Location endLocation) {
        this.endLocation = endLocation;
    }
}
