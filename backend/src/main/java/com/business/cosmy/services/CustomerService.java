package com.business.cosmy.services;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.CustomerDTO;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.Customer;
import com.business.cosmy.entity.CustomerProfile;
import com.business.cosmy.entity.RoleCustomers;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.CompanyRepository;
import com.business.cosmy.repositories.CustomerProfileRepository;
import com.business.cosmy.repositories.CustomerRepository;
import com.business.cosmy.repositories.RoleCustomersRepository;
import com.business.cosmy.repositories.jdbc.CustomerRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.transaction.Transactional;

@Service
public class CustomerService {

	@Autowired
	private CustomerRepository customerRepository;
	
	@Autowired
	private CustomerRepositoryJdbc customerRepositoryJdbc;
	
	@Autowired
	private CustomerProfileRepository customerProfileRepository;
	
	@Autowired
	private RoleCustomersRepository roleCustomersRepository;
	
	@Autowired
	private DatabaseLogger databaseLogger;
	
	@Autowired
	private HashingService hashingService;
	
	@Autowired
	private CompanyRepository companyRepository;
	
	public Page<CustomerDTO> findAll(Integer pageNo, Integer pageSize, String sortBy, String search) {
		Sort sort = Sort.by(Sort.Direction.ASC, "customerId");
	    Pageable paging = PageRequest.of(pageNo, pageSize, sort);
	    return  customerRepositoryJdbc.findAll(paging, search);
	}
	
	public List<RoleCustomers> findAllRoleCustomers(){
		return roleCustomersRepository.findAll();
	}
	
	public CustomerDTO saveOrUpdate(CustomerDTO customer, String empId) throws CustomException {
	    try {
	    	Company companyData = companyRepository.findByCompanyCode(customer.getCompanyCode());
	    	
	    	// Check if parent company is null
	        String companyCodeToUse = companyData.getParentCompany() == null ? companyData.getCompanyCode() : companyData.getParentCompany();
	        
	        Optional<Customer> customerOpt = customerRepository.findByUsernameAndCompanyCode(customer.getUsername(), companyCodeToUse);
	        
	        Customer customerData;
	        CustomerProfile customerProfileData;
	        
	        if (customerOpt.isPresent()) {
	            customerData = customerOpt.get();
	            customerProfileData = customerProfileRepository.findByCustId(customerData.getCustomerId());
	            
	            if (customerProfileData == null) {
	                throw new CustomException("Customer profile not found for the existing customer.");
	            }
	             
	            // Update existing customer
	            customerData.setUsername(customer.getUsername());
	            customerData.setPassword(hashingService.HashStringToSHA256(customer.getPassword()));
	            customerData.setFlagDel(customer.getFlagDel());
	            customerData.setCompanyCode(companyData.getParentCompany());
	            customerData.setRole(customer.getRole());
	            customerData.setUpdatedAt(customer.getUpdatedOn());
	            customerRepository.save(customerData);

	            // Update existing customer profile
	            customerProfileData.setCustName(customer.getCustName());
	            customerProfileData.setCustSurname(customer.getCustSurname());
	            customerProfileData.setFlagDel(customer.getFlagDel());
	            customerProfileData.setRole(customer.getRole());
	            customerProfileData.setUpdatedOn(customer.getUpdatedOn());
	            customerProfileData.setUpdatedBy(empId);
	            customerProfileData.setCompanyCodeMember(companyData.getCompanyCode());
	            
	            // Update  Location profile
	            customerProfileData.setPhoneNo(customer.getPhoneNo());
	            customerProfileData.setLocation(customer.getLocation());
	            customerProfileData.setDistrict(customer.getDistrict());
	            customerProfileData.setProvince(customer.getProvince());
	            customerProfileData.setPostcode(customer.getPostcode());
	            customerProfileRepository.save(customerProfileData);

	            databaseLogger.log("Update Customer", "/customer/saveOrUpdate", customer, 200, customerData, empId);
	        } else {
	        	
	            // Save new customer
	            customerData = new Customer();
	            customerData.setUsername(customer.getUsername());
	            customerData.setPassword(hashingService.HashStringToSHA256(customer.getPassword()));
	            customerData.setFlagDel("0");
	            customerData.setCompanyCode(companyData.getParentCompany());
	            customerData.setRole(customer.getRole());
	            customerData.setEmail(customer.getEmail());
	            customerData.setCreatedAt(customer.getCreatedOn());
	            customerRepository.save(customerData);

	            // Save new customer profile
	            customerProfileData = new CustomerProfile();
	            customerProfileData.setCustId(customerData.getCustomerId());
	            customerProfileData.setCompanyCode(companyData.getParentCompany());
	            customerProfileData.setCustName(customer.getCustName());
	            customerProfileData.setCustSurname(customer.getCustSurname());
	            customerProfileData.setFlagDel("0");
	            customerProfileData.setRole(customer.getRole());
	            customerProfileData.setCreatedOn(customer.getCreatedOn());
	            customerProfileData.setCreatedBy(empId);
	            customerProfileData.setCompanyCodeMember(companyData.getCompanyCode());
	            
	            // Save new Location profile
	            customerProfileData.setPhoneNo(customer.getPhoneNo());
	            customerProfileData.setLocation(customer.getLocation());
	            customerProfileData.setDistrict(customer.getDistrict());
	            customerProfileData.setProvince(customer.getProvince());
	            customerProfileData.setPostcode(customer.getPostcode());
	            
	            customerProfileRepository.save(customerProfileData);

	            databaseLogger.log("Save Customer", "/customer/saveOrUpdate", customer, 200, customerData, empId);
	        }

	        return customer;
	    } catch (Exception e) {
	        databaseLogger.log("Save Or Update", "/customer/saveOrUpdate", customer, 500, e.getMessage(), empId);
	        throw new CustomException("Error Save Or Update Customer");
	    }
	}
	
	   public Customer updateFlagDel(Customer customer, String empId) {
		   Customer update = customerRepository.findByUsername(customer.getUsername());
	        if (update != null) {
	            update.setFlagDel(customer.getFlagDel());
	            Customer savedCustomer = customerRepository.save(update);
	            databaseLogger.log("updateFlagDel", "/customer/updateFlagDel", customer, 200, savedCustomer, empId);
	            return savedCustomer;
	        } else {
	            RuntimeException e = new RuntimeException("Company not found");
	            databaseLogger.log("updateFlagDel", "/customer/updateFlagDel", customer, 404, e.getMessage(), empId);
	            throw e;
	        }
	    }
    
	   @Transactional
	    public void deleteCustomer(String username, String empId) {
	        try {
	        	customerRepository.deleteByUsername(username);
	            databaseLogger.log("deleteCustomer", "/customer/delete", username, 200, "Deleted successfully", empId);
	        } catch (Exception e) {
	            databaseLogger.log("deleteCustomer", "/customer/delete", username, 500, e.getMessage(), empId);
	            throw e;
	        }
	    }
}
