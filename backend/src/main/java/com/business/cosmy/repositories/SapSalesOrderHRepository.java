package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.SapSalesOrderH;

public interface SapSalesOrderHRepository extends JpaRepository<SapSalesOrderH, Integer>{
	
	List<SapSalesOrderH> findRefIdByOrderNo(String orderNo);
	SapSalesOrderH findSaleDataByRefId(String refId);
}
