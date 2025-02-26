package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.UnitResponse;

import com.business.cosmy.entity.Unit;

import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.UnitService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/unit")
public class UnitController {

	@Autowired
	UnitService UnitService;

	@GetMapping("/list/all")
	public ResponseEntity<List<Unit>> getAllUnit() throws CustomException {
		try {
			List<Unit> result = UnitService.findAllUnit();
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get List Unit Data: " + e.getMessage());
		}
	}

	@GetMapping("/list")
	public ResponseEntity<List<UnitResponse>> getAllUnits() throws CustomException {
		try {
			List<UnitResponse> result = UnitService.findAll();
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get Unit Data: " + e.getMessage());
		}
	}
}
