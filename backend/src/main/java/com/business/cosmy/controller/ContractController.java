package com.business.cosmy.controller;

import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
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

import com.business.cosmy.dto.ContractDTO;
import com.business.cosmy.dto.ContractPageDTO;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.entity.Contracts;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.ContractService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/contract")
public class ContractController {

 	@Autowired
    ContractService contractService;
 	
    @GetMapping("/list/all")
    public ResponseEntity<List<ContractDTO>> getAllCompanys() throws CustomException {
        try {
            List<ContractDTO> result = contractService.findAll();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Contract Data: " + e.getMessage());
        }
    }
    
	@GetMapping("/list")
	public ResponseEntity<ContractPageDTO> getAll(
	        @RequestParam(defaultValue = "0") Integer pageNo,
	        @RequestParam(defaultValue = "5") Integer pageSize,
	        @RequestParam(defaultValue = "companyId") String sortBy,
	        @RequestParam(required = false, defaultValue = "") Integer companyId) throws CustomException {
	    try {
	        Page<ContractDTO> response = contractService.findAll(pageNo, pageSize, sortBy, companyId);
	        List<ContractDTO> listContract = response.getContent();
	        ContractPageDTO result = new ContractPageDTO();
	        result.setTotal(response.getTotalElements());
	        result.setContractList(listContract);
	        return new ResponseEntity<>(result, HttpStatus.OK);
	    } catch (Exception e) {
	        throw new CustomException("Cannot Get Contract Data: " + e.getMessage());
	    }
	}
    
    @PostMapping("/saveorupdate")
    public ResponseEntity<Contracts> save(@RequestBody Contracts contracts,@RequestParam String empId) throws CustomException {
        try {
        	Contracts result = contractService.saveOrUpdate(contracts,empId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Contracts Data: " + e.getMessage());
        }
    }
    
    @PutMapping("/update/contract")
    public ResponseEntity<String> updatecontract(
    		@RequestBody Contracts contracts,
    		@RequestParam String empId)throws CustomException{
    	try {
    		contractService.updateActive(contracts,empId);
            return ResponseEntity.ok("success");
        } catch (Exception e) {
            throw new CustomException("Cannot Get Contract Data: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/delete")
    public String deleteContractsData(@RequestParam Integer contractId,@RequestParam String empId) throws CustomException {
        try {
        	contractService.deleteContracts(contractId,empId);
            return "success";
        } catch (Exception e) {
            throw new CustomException("Cannot Delete Contract Data : " + e.getMessage());
        }
    }
    
    @GetMapping("/checkdate")
    public String getCompanyByCompanyId(@RequestParam Integer companyId,@RequestParam String contractStart, @RequestParam String contractEnd) throws CustomException {
        try {
        	int result = contractService.findTotalContract(companyId,contractStart, contractEnd);
        	if(result != 0) {
        		return "active";
        	}else {
        		return "noactive";
        	}
        } catch (Exception e) {
            throw new CustomException("Cannot Get Contracts Data: " + e.getMessage());
        }
    }
    
    @GetMapping("/checkContract")
    public ResponseEntity<ResponseDTO> getCheckContractInDate(@RequestParam String orderNo,@RequestParam String date) throws CustomException {
        try {
        	ResponseDTO result = contractService.checkContractInDate(orderNo,date);
        	return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Contracts Data: " + e.getMessage());
        }
    }
    
}
