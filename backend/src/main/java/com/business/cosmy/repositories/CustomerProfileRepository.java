package com.business.cosmy.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.CustomerProfile;

public interface CustomerProfileRepository extends JpaRepository<CustomerProfile, Integer>{
	
	CustomerProfile findByCustId(Integer custId);

}
