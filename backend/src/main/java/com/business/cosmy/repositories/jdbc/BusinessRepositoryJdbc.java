package com.business.cosmy.repositories.jdbc;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.entity.Business;

public interface BusinessRepositoryJdbc {

    Page<Business> findAll(Pageable pageable, String search);
    
    int findBusIdByProductCode(String productCode);
}