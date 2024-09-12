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

import com.business.cosmy.dto.CompanyResponse;
import com.business.cosmy.entity.Company;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.CompanyService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/company")
public class CompanyController {
	
	 	@Autowired
	    CompanyService companyService;

	 	@GetMapping("/list/all")
		public ResponseEntity<List<Company>> getAllCompany() throws CustomException {
		   try {
		       List<Company> result = companyService.findAllCompany();
		       return ResponseEntity.ok(result);
		   } catch (Exception e) {
		       throw new CustomException("Cannot Get List Company Data: " + e.getMessage());
		   }
		}
	 	  
	    @GetMapping("/list")
	    public ResponseEntity<List<CompanyResponse>> getAllCompanys() throws CustomException {
	        try {
	            List<CompanyResponse> result = companyService.findAll();
	            return ResponseEntity.ok(result);
	        } catch (Exception e) {
	            throw new CustomException("Cannot Get Company Data: " + e.getMessage());
	        }
	    }
	    
	    @GetMapping("/list/parent/company")
	    public ResponseEntity<List<Company>> getListParentCompany() throws CustomException {
	        try {
	            List<Company> result = companyService.findSelectParentCompany();
	            return ResponseEntity.ok(result);
	        } catch (Exception e) {
	            throw new CustomException("Cannot Get List Parent Company Data: " + e.getMessage());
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
	    public ResponseEntity<String> updateCompany(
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
	        	companyService.deleteCompany(companyCode,empId);
	            return "success";
	        } catch (Exception e) {
	            throw new CustomException("Cannot Delete Company Data : " + e.getMessage());
	        }
	    }
}
