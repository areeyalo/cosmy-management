package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.ProductTypeResponse;

import com.business.cosmy.entity.ProductType;

import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.ProductTypeService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/producttype")
public class ProductTypeController {

	@Autowired
	ProductTypeService productTypeService;

	@GetMapping("/list/all")
	public ResponseEntity<List<ProductType>> getAllProductType() throws CustomException {
		try {
			List<ProductType> result = productTypeService.findAllProductType();
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get List ProductType Data: " + e.getMessage());
		}
	}

	@GetMapping("/list")
	public ResponseEntity<List<ProductTypeResponse>> getAllProductTypes() throws CustomException {
		try {
			List<ProductTypeResponse> result = productTypeService.findAll();
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get ProductType Data: " + e.getMessage());
		}
	}
}
