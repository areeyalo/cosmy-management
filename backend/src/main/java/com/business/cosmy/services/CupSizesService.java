package com.business.cosmy.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.CupSizes;
import com.business.cosmy.repositories.CupSizesRepository;
import com.business.cosmy.utils.DatabaseLogger;


@Service
public class CupSizesService {

	@Autowired
	CupSizesRepository cupSizesRepository;

	@Autowired
	DatabaseLogger databaseLogger;

	public CupSizes updateFlagDel(CupSizes cupSizes, String empId) {
		CupSizes update = cupSizesRepository.findByCupSizeId(cupSizes.getCupSizeId().intValue());
		if (update != null) {
			update.setFlagDel(cupSizes.getFlagDel());
			CupSizes savedCupSizes = cupSizesRepository.save(update);
			databaseLogger.log("updateFlagDel", "/cupSizes/updateFlagDel", cupSizes, 200, savedCupSizes, empId);
			return savedCupSizes;
		} else {
			RuntimeException e = new RuntimeException("CupSizes not found");
			databaseLogger.log("updateFlagDel", "/cupSizes/updateFlagDel", cupSizes, 404, e.getMessage(), empId);
			throw e;
		}
	}
}
