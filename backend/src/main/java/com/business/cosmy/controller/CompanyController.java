package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.entity.Company;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.CompanyService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/company")
public class CompanyController {
	
	 	@Autowired
	    CompanyService companyService;

	    @GetMapping("/get")
	    public ResponseEntity<List<Company>> getAllCompanys(@RequestParam String empId) throws CustomException {
	        try {
	            List<Company> result = companyService.findAll(empId);
	            return ResponseEntity.ok(result);
	        } catch (Exception e) {
	            throw new CustomException("Cannot Get Company Data: " + e.getMessage());
	        }
	    }
	    
	    @PostMapping("/saveorupdate")
	    public ResponseEntity<Company> saveOrUpdate(@RequestBody Company company,@RequestParam String empId) throws CustomException {
	        try {
	            Company result = companyService.saveOrUpdate(company,empId);
	            return ResponseEntity.ok(result);
	        } catch (Exception e) {
	            throw new CustomException("Cannot Get Company Data: " + e.getMessage());
	        }
	    }
	    
	    @PutMapping("/update/company")
	    public ResponseEntity<String> updateCart(
	    		@RequestBody Company company,
	    		@RequestParam String empId)throws CustomException{
	    	try {
	            companyService.updateFlagDel(company,empId);
	            return ResponseEntity.ok("success");
	        } catch (Exception e) {
	            throw new CustomException("Cannot Get Company Data: " + e.getMessage());
	        }
	    }
	    
	    @DeleteMapping("/delete")
	    public String deleteCompanyData(@RequestParam String companyCode,@RequestParam String empId) throws CustomException {
	        try {
	            // delete company
	        	companyService.deleteCompany(companyCode,empId);
	            return "success";
	        } catch (Exception e) {
	            throw new CustomException("Cannot Delete Company Data : " + e.getMessage());
	        }
	    }
}
