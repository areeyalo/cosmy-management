package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.ContractResponse;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.DiscountRate;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.DiscountService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/discount")
public class DiscountController {

    @Autowired
    DiscountService discountService;
    
    @GetMapping("/get")
    public ResponseEntity<List<ContractResponse>> getDiscountData() throws CustomException {
        try {

            List<ContractResponse> result = discountService.findByContract();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Discount Rate Data: " + e.getMessage());
        }
    }
    
    @PostMapping("/saveorupdate")
    public ResponseEntity<List<DiscountRate>> saveOrUpdate(@RequestBody List<DiscountRate> discountRates, @RequestParam String empId) throws CustomException {
        try {
            List<DiscountRate> results = discountService.saveOrUpdate(discountRates, empId);
            return ResponseEntity.ok(results);
        } catch (CustomException e) {
            throw new CustomException("Cannot Save or Update DiscountRate Data: " + e.getMessage());
        }
    }
    
    @PutMapping("/update/discount")
    public ResponseEntity<String> updateDiscountRate(
    		@RequestBody DiscountRate discountRate,
    		@RequestParam String empId)throws CustomException{
    	try {
    		discountService.updateActive(discountRate,empId);
            return ResponseEntity.ok("success");
        } catch (Exception e) {
            throw new CustomException("Cannot Get DiscountRate Data: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/delete")
    public String deleteDiscountRate(@RequestParam Integer discId,@RequestParam String empId) throws CustomException {
        try {
        	discountService.deleteDiscountRate(discId,empId);
            return "success";
        } catch (Exception e) {
            throw new CustomException("Cannot Delete DiscountRate Data : " + e.getMessage());
        }
    }
    
    @GetMapping("/get/contractId/{contractId}")
    public ResponseEntity<List<DiscountRate>> getByContractId(
            @PathVariable Integer contractId
            ) throws CustomException {
        try {
        	List<DiscountRate> result = discountService.findByContractId(contractId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get DiscountRate Data: " + e.getMessage());
        }
    }
    
    @GetMapping("/check/total/item/discount")
    public ResponseEntity<ResponseDTO> CheckTotalDiscountRate(
    		@RequestParam String orderNo
            ) throws CustomException {
        try {
        	ResponseDTO result = discountService.checkTotalDiscountRate(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get DiscountRate Data: " + e.getMessage());
        }
    }

}
