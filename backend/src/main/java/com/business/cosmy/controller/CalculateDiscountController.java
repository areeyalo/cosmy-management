package com.business.cosmy.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.ProductTypeResponse;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.services.CalculateDiscountService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/cal/discount")
public class CalculateDiscountController {
	
	@Autowired
	CalculateDiscountService calDisService;

    @PutMapping("/{orderNo}")
    public ResponseEntity<ResponseDTO> testRuncalculateDiscountRate(@PathVariable String orderNo, @RequestParam String userId) {
        try {
        	ResponseDTO testRun = calDisService.testRunCalculateDiscountRate(orderNo, userId);
            return ResponseEntity.ok(testRun); 
        } catch (Exception e) {
            return ResponseEntity.status(500).build(); 
        }
    }
    
    @PutMapping("/notype/{orderNo}")
    public ResponseEntity<ResponseDTO> testRuncalculateDiscountRateNotype(@PathVariable String orderNo, @RequestParam String userId) {
        try {
        	ResponseDTO testRun = calDisService.testRunCalculateDiscountRateNotype(orderNo, userId);
            return ResponseEntity.ok(testRun); 
        } catch (Exception e) {
            return ResponseEntity.status(500).build(); 
        }
    }
    
    @DeleteMapping("/del/{orderNo}")
    public ResponseEntity<ResponseDTO> clearCalculateDiscountRateTemp(@PathVariable String orderNo) {
        try {
        	ResponseDTO testRun = calDisService.clearTempData(orderNo);
            return ResponseEntity.ok(testRun); 
        } catch (Exception e) {
            return ResponseEntity.status(500).build(); 
        }
    }
    
    @PutMapping("/{orderNo}/update/cal/discount")
    public ResponseEntity<ResponseDTO> updateCalDiscountRate(@PathVariable String orderNo, @RequestParam String userId) {
        try {
        	ResponseDTO response = calDisService.updateCalDiscountRate(orderNo, userId);
            return ResponseEntity.ok(response); 
        } catch (Exception e) {
            return ResponseEntity.status(500).build(); 
        }
    }
    
    @GetMapping("/checkType/{orderNo}")
    public ResponseEntity<ProductTypeResponse> checkTypeProduct(@PathVariable String orderNo) {
        try {
        	ProductTypeResponse response = calDisService.checkTypeProductOrder(orderNo);
            return ResponseEntity.ok(response); 
        } catch (Exception e) {
            return ResponseEntity.status(500).build(); 
        }
    }
}
