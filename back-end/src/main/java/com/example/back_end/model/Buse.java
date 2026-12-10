package com.example.back_end.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name="buses")
public class Buse {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "bus_code", nullable = false)
    private String bus_code;

    public enum busStatus {
        AVAILABLE,
        BOOKED,
        ON_TRIP,
        MAINTENANCE,
        OUT_OF_SERVICE
    }
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private busStatus status;   

    @Column(nullable = false)
    private Integer capacity;

    public enum BusType{
        STANDARD,
        VIP,
        SLEEPER,
        MINIVAN,
        LUXURY,
        ELECTRIC
    }
    @Enumerated(EnumType.STRING)
    @Column(name = "bus_type")
    private BusType bus_type;

    @Column(name = "plate_number")
    private String plate_number;

    public Long getId(){
        return id;
    }

    public String getBusCode(){
        return bus_code;
    }

    public busStatus getStatus(){
        return status ;
    }

    public Integer getCapacity(){
        return capacity;
    }

    public BusType getBusType(){
        return bus_type;
    }

    public String getPlate_number(){
        return plate_number;
    }

    public void setId(Long id){
        this.id =  id;
    }

    public void setBusCode(String bus_code){
        this.bus_code = bus_code;
    }

    public void setStatus(busStatus status){
        this.status = status;
    }

    public void setCapacity(Integer capacity){
        this.capacity = capacity;
    }

    public void setBusType(BusType bus_type){
        this.bus_type = bus_type;
    }

    public void setPlate_number(String plate_number){
        this.plate_number = plate_number;
    }
}
