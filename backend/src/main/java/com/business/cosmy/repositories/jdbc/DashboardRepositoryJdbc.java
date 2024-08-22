package com.business.cosmy.repositories.jdbc;

import java.util.Date;
import java.util.List;

import com.business.cosmy.dto.DashboardDTO;

public interface DashboardRepositoryJdbc {

	List<DashboardDTO> findAll(Date orderDate,Date orderEndDate);
	
	List<DashboardDTO> findAllTopProduct(Date orderDate,Date orderEndDate);
	
	List<DashboardDTO> findAllTopStyle(Date orderDate,Date orderEndDate);
	
	List<DashboardDTO> findAllTopSku(Date orderDate,Date orderEndDate);
	
	List<DashboardDTO> findAllTotalProductType(Date orderDate,Date orderEndDate);
}
