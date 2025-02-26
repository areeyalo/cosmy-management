package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.Contracts;

public interface ContractRepository extends JpaRepository<Contracts, Integer>{

	List<Contracts> findAll();
	
	void deleteByContractId(int contractId);
	
	Contracts findByContractId(int contractId);
	
	List<Contracts> findByActive(int active);
}
