package com.example.back_end.service;

import java.util.List;

import com.example.back_end.model.Bus;

public interface BusService {

    List<Bus> getAllBuse();

    Bus getBusById(Long id);

    Bus createBus(Bus bus);

    Bus updateBus(Long id, Bus bus);

    void deleteBus(Long id);
}
