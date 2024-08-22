package com.business.cosmy.services;

import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.DashboardDTO;
import com.business.cosmy.dto.TotalOrderDTO;
import com.business.cosmy.repositories.jdbc.DashboardRepositoryJdbc;

@Service
public class DashboardService {
	
	@Autowired
	DashboardRepositoryJdbc dashboardRepositoryJdbc;
	
	public List<DashboardDTO> findAll(Date orderDate, Date orderEndDate){
		return dashboardRepositoryJdbc.findAll(orderDate,orderEndDate);
	}
	
	public List<DashboardDTO> findAllTopProduct(Date orderDate, Date orderEndDate){
		return dashboardRepositoryJdbc.findAllTopProduct(orderDate,orderEndDate);
	}
	
	public List<DashboardDTO> findAllTopStyle(Date orderDate, Date orderEndDate){
		return dashboardRepositoryJdbc.findAllTopStyle(orderDate,orderEndDate);
	}
	
	public List<DashboardDTO> findAllTopSku(Date orderDate, Date orderEndDate){
		return dashboardRepositoryJdbc.findAllTopSku(orderDate,orderEndDate);
	}
	
	public List<DashboardDTO> findAllTotalProductType(Date orderDate, Date orderEndDate){
		return dashboardRepositoryJdbc.findAllTotalProductType(orderDate,orderEndDate);
	}

}
