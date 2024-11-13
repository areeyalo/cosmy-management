package com.business.cosmy.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.ShippingAddress;

import java.util.List;


public interface ShippingAddressRepository extends JpaRepository<ShippingAddress, Integer> {
    List<ShippingAddress> findAll();
    // ค้นหาที่อยู่จัดส่งทั้งหมดโดยใช้ companyId

    //ShippingAddress findByParentCompany(Integer parentComapny);

    List<ShippingAddress> findByCompanyId(Integer companyId);
    ShippingAddress findByShipNo(Integer shipNo);

    void deleteByCompanyId(Integer companyId);
    
    // ค้นหาที่อยู่หลัก (main address) ของบริษัท
    ShippingAddress findByCompanyIdAndMainAddress(Integer companyId, String mainAddress);

}


