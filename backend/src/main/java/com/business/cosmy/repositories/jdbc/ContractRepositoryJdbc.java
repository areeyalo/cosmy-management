package com.business.cosmy.repositories.jdbc;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.entity.Contracts;

public interface ContractRepositoryJdbc {

	int findTotalContract(Integer companyId, String contractStart,String contractEnd);
	
	Page<Contracts> findAll(Pageable pageable, Integer companyId);
}
