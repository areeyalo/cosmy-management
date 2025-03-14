package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.BusinessResponse;
import com.business.cosmy.entity.Business;
import com.business.cosmy.entity.MasterBusiness;
import com.business.cosmy.repositories.BusinessRepository;
import com.business.cosmy.repositories.MasterBusinessRepository;
import com.business.cosmy.repositories.jdbc.BusinessRepositoryJdbc;

@Service
public class BusinessService {

	@Autowired
	BusinessRepository businessRepository;

	@Autowired
	BusinessRepositoryJdbc businessRepositoryJdbc;

	@Autowired
	MasterBusinessRepository masterBusinessRepository;

	public List<Business> findAllBusiness() {
		return businessRepository.findAll();
	}

	public List<BusinessResponse> findAll() {

		List<BusinessResponse> arrayBusiness = new ArrayList<>();
		List<Business> listData = businessRepository.findAll();
		for (Business data : listData) {

			BusinessResponse response = new BusinessResponse();
			response.setBusId(data.getBusId());
			response.setBusName(data.getBusName());
			response.setBusDesc(data.getBusDesc());
			response.setFlagDel(data.getFlagDel());
			response.setProductTypeId(data.getProdcutTypeId());

			arrayBusiness.add(response);

		}
		return arrayBusiness;
	}

	public Business findByBusId(Integer busId) {
		return businessRepository.findByBusId(busId);
	}

	public List<MasterBusiness> findByFlagDel(Integer flagDel) {
		return masterBusinessRepository.findByFlagDel(flagDel);
	}

	public int findByProductCode(String productCode) {
		return businessRepositoryJdbc.findBusIdByProductCode(productCode);
	}

}
