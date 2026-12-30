package com.example.back_end.service;

import com.example.back_end.model.Bus;
import com.example.back_end.repository.BusRepository;
import com.example.back_end.service.BusService;

import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class BusServiceImpl implements BusService {
    private final BusRepository repository;

    public BusServiceImpl(BusRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<Bus> getAllBuse() {
        return repository.findAll();
    }

    @Override
    public Bus getBusById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bus not found with id: " + id));
    }

    @Override
    public Bus createBus(Bus bus) {
        if (bus.getStatus() == null) {
            bus.setStatus(Bus.busStatus.AVAILABLE);
        }
        if (bus.getBusType() == null) {
            bus.setBusType(Bus.BusType.STANDARD);
        }
        return repository.save(bus);
    }

    @Override
    public Bus updateBus(Long id, Bus bus) {
        Bus existingBus = getBusById(id);

        if (bus.getBusCode() != null) {
            existingBus.setBusCode(bus.getBusCode());
        }
        if (bus.getStatus() != null) {
            existingBus.setStatus(bus.getStatus());
        }
        if (bus.getCapacity() != null) {
            existingBus.setCapacity(bus.getCapacity());
        }
        if (bus.getBusType() != null) {
            existingBus.setBusType(bus.getBusType());
        }
        if (bus.getPlateNumber() != null) {
            existingBus.setPlateNumber(bus.getPlateNumber());
        }

        return repository.save(existingBus);
    }

    @Override
    public void deleteBus(Long id) {
        Bus bus = getBusById(id);
        repository.delete(bus);
    }
}
