package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.BusinessResponse;

import com.business.cosmy.entity.Business;
import com.business.cosmy.entity.MasterBusiness;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.BusinessService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/business")
public class BusinessController {

	@Autowired
	BusinessService businessService;

	@GetMapping("/list/all")
	public ResponseEntity<List<Business>> getAllBusiness() throws CustomException {
		try {
			List<Business> result = businessService.findAllBusiness();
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
}
