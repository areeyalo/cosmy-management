package com.business.cosmy.dto;

import lombok.Data;

@Data
public class TotalOrderDTO {
	
	private Integer stepId;
	private Integer totalOrder;
	private Double totalPrice;
	private Integer totalReqQty;
}
