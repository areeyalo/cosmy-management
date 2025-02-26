package com.business.cosmy.services;

import java.sql.Date;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.UnitResponse;
import com.business.cosmy.dto.UnitResponse;
import com.business.cosmy.entity.Unit;
import com.business.cosmy.entity.Unit;
import com.business.cosmy.repositories.UnitRepository;
import com.business.cosmy.repositories.jdbc.UnitRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

@Service
public class UnitService {

	@Autowired
	UnitRepositoryJdbc unitRepositoryJdbc;

	@Autowired
	UnitRepository unitRepository;

	@Autowired
	DatabaseLogger databaseLogger;

	public List<Unit> findAllUnit() {
		return unitRepository.findAll();
	}

	public List<UnitResponse> findAll() {
		List<UnitResponse> arrayUnit = new ArrayList<>();
		List<Unit> listData = unitRepository.findAll();
		for (Unit data : listData) {

			UnitResponse response = new UnitResponse();
			response.setUnitId(data.getUnitId());
			response.setUnitName(data.getUnitName());
			response.setUnitSign(data.getUnitSign());
			response.setCreatedOn(data.getCreatedOn());
			response.setFlagDel(data.getFlagDel());

			arrayUnit.add(response);

		}
		return arrayUnit;
	}

	public Unit findOneUnitByNameSign(String currency, String currencyCode) {
		Unit unit = new Unit();
		unit = unitRepositoryJdbc.findOneUnitByNameSign(currency, currencyCode);
		return unit;
	}

}
