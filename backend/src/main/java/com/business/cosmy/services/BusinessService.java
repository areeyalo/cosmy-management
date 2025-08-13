package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.BusinessResponse;
import com.business.cosmy.entity.Business;
import com.business.cosmy.entity.MasterBusiness;
import com.business.cosmy.entity.Product;
import com.business.cosmy.entity.ProductGroupCode;
import com.business.cosmy.entity.ProductType;
import com.business.cosmy.repositories.BusinessRepository;
import com.business.cosmy.repositories.MasterBusinessRepository;
import com.business.cosmy.repositories.ProductGroupCodeRepository;
import com.business.cosmy.repositories.jdbc.BusinessRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

@Service
public class BusinessService {

	@Autowired
	BusinessRepository businessRepository;

	@Autowired
	BusinessRepositoryJdbc businessRepositoryJdbc;

	@Autowired
	MasterBusinessRepository masterBusinessRepository;

	@Autowired
	ProductGroupCodeRepository productGroupCodeRepository;

	@Autowired
	ProductTypeService productTypeService;

	@Autowired
	DatabaseLogger databaseLogger;

	public List<Business> findAllBusiness() {
		return businessRepository.findAll();
	}

	public Page<BusinessResponse> findAll(Integer pageNo, Integer pageSize, String sortBy, String search) {
		Sort sort = Sort.by(Sort.Direction.ASC, "busId");
		Pageable paging = PageRequest.of(pageNo, pageSize, sort);
		Page<Business> buses = businessRepositoryJdbc.findAll(paging, search);

		List<BusinessResponse> list_bus = new ArrayList<>();
		for (Business bus : buses) {
			BusinessResponse res = new BusinessResponse();
			res.setBusId(bus.getBusId());
			res.setBusName(bus.getBusName());
			res.setBusDesc(bus.getBusDesc());
			res.setFlagDel(bus.getFlagDel());
			res.setProductTypeId(bus.getProdcutTypeId());

			ProductType productType = productTypeService.findByProductTypeId(bus.getProdcutTypeId());
			if (productType != null) {
				res.setProductTypeName(productType.getProductTypeName());
				res.setISCalDSICOUNTRATE(productType.getISCalDSICOUNTRATE());
			}

			List<ProductGroupCode> prdgrp = productGroupCodeRepository.findByBusName(bus.getBusName());
			res.setListProductGroupCode(prdgrp);
			list_bus.add(res);
		}

		Page<BusinessResponse> arrayBusiness = new PageImpl<>(list_bus);
		return arrayBusiness;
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

	public Business updateFlagDel(BusinessResponse business, String empId) {
		Business update = businessRepository.findByBusId(business.getBusId());
		if (update != null) {
			update.setFlagDel(business.getFlagDel());
			Business savedBusiness = businessRepository.save(update);
			databaseLogger.log("updateFlagDel", "/business/updateFlagDel", business, 200, savedBusiness, empId);
			return savedBusiness;
		} else {
			RuntimeException e = new RuntimeException("Product not found");
			databaseLogger.log("updateFlagDel", "/business/updateFlagDel", business, 404, e.getMessage(), empId);
			throw e;
		}
	}

	public Business updateData(Business bus, String updateBy) {
		if (bus != null) {
			Business savedBusiness = businessRepository.save(bus);
			databaseLogger.log("updateData", "/business/updateData", bus, 200, savedBusiness, updateBy);
			return savedBusiness;
		} else {
			RuntimeException e = new RuntimeException("Product not found");
			databaseLogger.log("updateData", "/business/updateData", bus, 404, e.getMessage(), updateBy);
			throw e;
		}
	}

}
