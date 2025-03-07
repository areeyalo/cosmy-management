package com.business.cosmy.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.BusColorsResponse;
import com.business.cosmy.repositories.jdbc.BusColorsRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

@Service
public class BusColorsService {

	@Autowired
	BusColorsRepositoryJdbc busColorsRepositoryJdbc;

	@Autowired
	DatabaseLogger databaseLogger;

	public List<BusColorsResponse> findAllBusColorByBusId(int busId) {
		return busColorsRepositoryJdbc.findAllBusColorByBusId(busId);
	}
}
