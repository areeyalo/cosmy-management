package com.business.cosmy.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.ShippingAddress;

import java.util.List;


public interface ShippingAddressRepository extends JpaRepository<ShippingAddress, Integer> {
    List<ShippingAddress> findAll();
    
    List<ShippingAddress> findByCompanyId(Integer companyId);
    
    ShippingAddress findByShipNo(Integer shipNo);

    void deleteByCompanyId(Integer companyId);
    
    ShippingAddress findByCompanyIdAndMainAddress(Integer companyId, String mainAddress);

    //ShippingAddress findByOrderNo(String orderNo);

}


