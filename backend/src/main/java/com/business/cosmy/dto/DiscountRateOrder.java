package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class DiscountRateOrder {
	
	private Integer discountRate;
	private String salesNo;
	private String deliveryNo;
	private String billingNo;
	private List<Product> products;
}
