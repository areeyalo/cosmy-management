package com.business.cosmy.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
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

import com.business.cosmy.dto.CustomerDTO;
import com.business.cosmy.dto.CustomerResponse;
import com.business.cosmy.entity.Customer;
import com.business.cosmy.entity.RoleCustomers;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.CustomerService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/customer")
public class CustomerController {

	@Autowired
    CustomerService customerService;

	@GetMapping("/list")
	public ResponseEntity<CustomerResponse> getAllCustomer(
	        @RequestParam(defaultValue = "0") Integer pageNo,
	        @RequestParam(defaultValue = "5") Integer pageSize,
	        @RequestParam(defaultValue = "customerId") String sortBy,
	        @RequestParam(required = false, defaultValue = "") String search) throws CustomException {
	    try {
	        Page<CustomerDTO> response = customerService.findAll(pageNo, pageSize, sortBy, search);
	        List<CustomerDTO> listCustomer = response.getContent();
	        CustomerResponse result = new CustomerResponse();
	        result.setTotal(response.getTotalElements());
	        result.setCustomerList(listCustomer);
	        return new ResponseEntity<>(result, HttpStatus.OK);
	    } catch (Exception e) {
	        throw new CustomException("Cannot Get Customer Data: " + e.getMessage());
	    }
	}
	
    @GetMapping("/roles/list")
    public ResponseEntity<List<RoleCustomers>> getAllRoleCustomers() throws CustomException {
        try {
            List<RoleCustomers> result = customerService.findAllRoleCustomers();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Role Data: " + e.getMessage());
        }
    }
    
    @PostMapping("/saveorupdate")
    public ResponseEntity<Customer> saveOrUpdateCustomer(@RequestBody Customer customer, @RequestParam String empId) throws CustomException {
        try {
            Customer result = customerService.saveOrUpdate(customer, empId);
            return ResponseEntity.ok(result);
  	        } catch (Exception e) {
  	            throw new CustomException("Cannot Get Customer Data: " + e.getMessage());
  	        }
    }
    
    @PutMapping("/update/customer")
    public ResponseEntity<String> updateCustomer(
    		@RequestBody Customer customer,
    		@RequestParam String empId)throws CustomException{
    	try {
    		customerService.updateFlagDel(customer,empId);
            return ResponseEntity.ok("success");
        } catch (Exception e) {
            throw new CustomException("Cannot Get Customer Data: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/delete")
    public String deleteCustomerData(@RequestParam String username,@RequestParam String empId) throws CustomException {
        try {
        	customerService.deleteCustomer(username,empId);
            return "success";
        } catch (Exception e) {
            throw new CustomException("Cannot Delete Customer Data : " + e.getMessage());
        }
    }
    
    @GetMapping("/check/{username}")
    public ResponseEntity<Map<String, Object>> findByUsername(@PathVariable String username) throws CustomException {
        Map<String, Object> response = new HashMap<>();
        try {
            Customer customer = customerService.findByUsername(username);
            if (customer != null) {
                response.put("status", false); 
                response.put("message", "Username is already used.");
                return ResponseEntity.ok(response);
            } else {
                response.put("status", true); 
                response.put("message", "Username is available.");
                return ResponseEntity.ok(response);
            }
        } catch (Exception e) {
            throw new CustomException("Cannot find Customer Data: " + e.getMessage());
        }
    }
}
