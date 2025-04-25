package com.business.cosmy.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.salesOrder.SalesOrderRequest.SalesOrderRequestDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.SalesOrderResponseDTO;
import com.business.cosmy.services.SalesOrderService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/salesorder")
public class SalesOrderController {

	@Autowired
	private SalesOrderService salesOrderService;


	@PostMapping("/create/testRun")
	public SalesOrderResponseDTO testRunCreateSalesOrder(@RequestBody SalesOrderRequestDTO request) throws Exception {
	return salesOrderService.testRunCreateSalesOrder(request);
	}
	
	@PostMapping("/create/actualRun")
	public SalesOrderResponseDTO actualRunCreateSalesOrder(@RequestBody SalesOrderRequestDTO request) throws Exception {
	return salesOrderService.actualRunCreateSalesOrder(request);
	}
}
