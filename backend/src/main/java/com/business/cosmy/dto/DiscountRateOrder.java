package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class DiscountRateOrder {
	
	private Integer discountRate;
	private List<Product> products;
}
