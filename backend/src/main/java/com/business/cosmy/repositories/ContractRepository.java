package com.business.cosmy.repositories;

import java.util.Date;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.Contracts;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ContractRepository extends JpaRepository<Contracts, Integer>{

	List<Contracts> findAll();
	
	void deleteByContractId(int contractId);
	
	Contracts findByContractId(int contractId);
	
	List<Contracts> findByActive(int active);
	
	@Query("SELECT c FROM Contracts c WHERE c.contractId = :contractId AND :date BETWEEN c.contractStart AND c.contractEnd")
	Contracts findValidContract(@Param("contractId") int contractId, @Param("date") String date);
	
	

}
