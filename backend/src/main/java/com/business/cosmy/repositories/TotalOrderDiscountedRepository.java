package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.TotalOrderDiscounted;

public interface TotalOrderDiscountedRepository extends JpaRepository <TotalOrderDiscounted, Integer>{
	
	List<TotalOrderDiscounted> findByContractId(Integer contractId);

}
