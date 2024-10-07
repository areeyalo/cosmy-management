package com.business.cosmy.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.Customer;

public interface CustomerRepository extends JpaRepository<Customer, Integer>{

	List<Customer> findAll();
	
	Customer findByUsername(String username);

	void deleteByUsername(String username);
	
	Optional<Customer> findByUsernameAndCompanyCode(String username,String companyCode);
	
	Optional<Customer> findByCustomerId(Integer customerId);
}
