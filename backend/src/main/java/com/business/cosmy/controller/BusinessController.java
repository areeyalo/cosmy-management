package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.BusinessDTO;
import com.business.cosmy.dto.BusinessGroupCodeResponse;
import com.business.cosmy.dto.BusinessResponse;
import com.business.cosmy.entity.Business;
import com.business.cosmy.entity.MasterBusiness;
import com.business.cosmy.entity.ProductGroupCode;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.BusinessService;
import com.business.cosmy.services.ProductGroupCodeService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/business")
public class BusinessController {

	@Autowired
	BusinessService businessService;

	@Autowired
	ProductGroupCodeService productGroupCodeService;

	@GetMapping("/list/all")
	public ResponseEntity<List<Business>> getAllBusiness() throws CustomException {
		try {
			List<Business> result = businessService.findAllBusiness();
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get List Business Data: " + e.getMessage());
		}
	}

	@GetMapping("/list/all-active")
	public ResponseEntity<List<Business>> findAllBusinessActive() throws CustomException {
		try {
			List<Business> result = businessService.findAllBusinessActive();
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get List Business Data: " + e.getMessage());
		}
	}

	@GetMapping("/list")
	public ResponseEntity<List<BusinessResponse>> getAllBusinesss() throws CustomException {
		try {
			List<BusinessResponse> result = businessService.findAll();
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get Business Data: " + e.getMessage());
		}
	}

	@GetMapping("listmaster")
	public ResponseEntity<?> getMasterBusinessList() throws CustomException {
		try {
			List<MasterBusiness> bus = businessService.findByFlagDel(0);
			return ResponseEntity.ok(bus);
		} catch (Exception e) {
			throw new CustomException("Cannot find Master Business: " + e.getMessage());
		}
	}

	@GetMapping("list/query")
	public ResponseEntity<?> getBusinessListQuery(
			@RequestParam(defaultValue = "0") Integer pageNo,
			@RequestParam(defaultValue = "10") Integer pageSize,
			@RequestParam(defaultValue = "busId") String sortBy,
			@RequestParam(required = false, defaultValue = "") String search) throws CustomException {
		try {
			Page<BusinessResponse> response = businessService.findAll(pageNo, pageSize, sortBy, search);
			List<BusinessResponse> listBusiness = response.getContent();
			BusinessGroupCodeResponse result = new BusinessGroupCodeResponse();
			result.setTotal(response.getTotalElements());
			result.setBusinessDTOs(listBusiness);
			return new ResponseEntity<>(result, HttpStatus.OK);
		} catch (Exception e) {
			throw new CustomException("Cannot Get Business Data: " + e.getMessage());
		}
	}

	@PutMapping("/update/setflagdel")
	public ResponseEntity<String> updateFlagDel(@RequestBody BusinessResponse business, @RequestParam String empId)
			throws CustomException {
		try {
			businessService.updateFlagDel(business, empId);
			return ResponseEntity.ok("success");
		} catch (Exception e) {
			throw new CustomException("Cannot Set Flag Del : " + e.getMessage());
		}
	}

	@PostMapping("/saveorupdate")
	public ResponseEntity<Business> saveOrUpdate(@RequestBody BusinessResponse business, @RequestParam String empId)
			throws CustomException {
		try {
			// check business
			Business chk_bus = businessService.findByBusName(business.getBusName());
			if (chk_bus == null) {
				business.setFlagDel(false);
				Business result = businessService.saveOrUpdate(business, empId);

				// CLEAR DATA in [CM_MAS_PRODGRP_CODE]
				productGroupCodeService.clearProductCodeByBusiness(business.getBusName());

				// Edit [BUS_NAME] & [PRODCUT_TYPE_ID] in [CM_MAS_PRODGRP_CODE]
				String whereProductCode = "";
				for (ProductGroupCode pd : business.getListProductGroupCode()) {
					if (whereProductCode.equals("")) {
						whereProductCode += "'" + pd.getProdgrpCode() + "'";
					} else {
						whereProductCode += ",'" + pd.getProdgrpCode() + "'";
					}
				}

				int suc = productGroupCodeService.updateProductCodeByBusiness(business.getBusName(),
						business.getProductTypeId(), whereProductCode);

				return ResponseEntity.ok(result);
			} else {
				throw new CustomException("มีข้อมูลนี้ในระบบแล้ว!!");
			}

		} catch (Exception e) {
			throw new CustomException("Cannot Add Business Data: " + e.getMessage());
		}
	}

	@PutMapping("/updatedata")
	public ResponseEntity<?> updateBusinessData(@RequestBody BusinessResponse business)
			throws CustomException {
		try {
			// Edit [BUS_DESC] & [PRODCUT_TYPE_ID] in [CM_MAS_BUSINESS]
			Business bus = businessService.findByBusId(business.getBusId());
			bus.setBusDesc(business.getBusDesc());
			bus.setProdcutTypeId(business.getProductTypeId());
			businessService.updateData(bus, business.getUpdatedBy());

			// CLEAR DATA in [CM_MAS_PRODGRP_CODE]
			productGroupCodeService.clearProductCodeByBusiness(business.getBusName());

			// Edit [BUS_NAME] & [PRODCUT_TYPE_ID] in [CM_MAS_PRODGRP_CODE]
			String whereProductCode = "";
			for (ProductGroupCode pd : business.getListProductGroupCode()) {
				if (whereProductCode.equals("")) {
					whereProductCode += "'" + pd.getProdgrpCode() + "'";
				} else {
					whereProductCode += ",'" + pd.getProdgrpCode() + "'";
				}
			}

			int suc = productGroupCodeService.updateProductCodeByBusiness(business.getBusName(),
					business.getProductTypeId(), whereProductCode);

			return ResponseEntity.ok("success");
		} catch (Exception e) {
			throw new CustomException("Cannot Update Business Data : " + e.getMessage());
		}
	}
}
