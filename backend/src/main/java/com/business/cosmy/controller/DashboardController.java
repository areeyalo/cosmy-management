package com.business.cosmy.controller;

import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.DashboardDTO;
import com.business.cosmy.dto.TotalOrderDTO;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.DashboardService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/dashboard")
public class DashboardController {

	@Autowired
	DashboardService dashboardService;
	
	@GetMapping("/get/list")
	public ResponseEntity<List<DashboardDTO>> getAll(
	        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date orderDate, 
	        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date orderEndDate) throws CustomException {
	    try {
	        List<DashboardDTO> result = dashboardService.findAll(orderDate, orderEndDate);
	        return ResponseEntity.ok(result);
	    } catch (Exception e) {
	        throw new CustomException("Cannot Get Total Data: " + e.getMessage());
	    }
	}
	
	@GetMapping("/get/list/top/product")
	public ResponseEntity<List<DashboardDTO>> getAllTopProduct(
	        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date orderDate, 
	        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date orderEndDate) throws CustomException {
	    try {
	        List<DashboardDTO> result = dashboardService.findAllTopProduct(orderDate, orderEndDate);
	        return ResponseEntity.ok(result);
	    } catch (Exception e) {
	        throw new CustomException("Cannot Get Total Top Product: " + e.getMessage());
	    }
	}
	
	@GetMapping("/get/list/top/style")
	public ResponseEntity<List<DashboardDTO>> getAllTopStyle(
	        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date orderDate, 
	        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date orderEndDate) throws CustomException {
	    try {
	        List<DashboardDTO> result = dashboardService.findAllTopStyle(orderDate, orderEndDate);
	        return ResponseEntity.ok(result);
	    } catch (Exception e) {
	        throw new CustomException("Cannot Get Total Top Style: " + e.getMessage());
	    }
	}
	
	@GetMapping("/get/list/top/sku")
	public ResponseEntity<List<DashboardDTO>> getAllTopSku(
	        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date orderDate, 
	        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date orderEndDate) throws CustomException {
	    try {
	        List<DashboardDTO> result = dashboardService.findAllTopSku(orderDate, orderEndDate);
	        return ResponseEntity.ok(result);
	    } catch (Exception e) {
	        throw new CustomException("Cannot Get Total Top Sku: " + e.getMessage());
	    }
	}
    
	@GetMapping("/get/list/producttype")
	public ResponseEntity<List<DashboardDTO>> getAllTotalProductType(
	        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date orderDate, 
	        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date orderEndDate) throws CustomException {
	    try {
	        List<DashboardDTO> result = dashboardService.findAllTotalProductType(orderDate, orderEndDate);
	        return ResponseEntity.ok(result);
	    } catch (Exception e) {
	        throw new CustomException("Cannot Get Total Product Type " + e.getMessage());
	    }
	}
}
