package com.business.cosmy.repositories.jdbc;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.CustomerDTO;

public interface CustomerRepositoryJdbc {
	
    Page<CustomerDTO> findAll(Pageable pageable, String search);
    
    CustomerDTO findByCustId(Integer custId);
}
