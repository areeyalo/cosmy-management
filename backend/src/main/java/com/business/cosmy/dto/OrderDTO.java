package com.business.cosmy.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class OrderDTO {

	private String orderNo;
	private LocalDateTime orderDate;
	private Integer reqQty;
	private Integer overReqQty;
	private Integer stepId;
	private Integer totalPrice;
	private String sales_No;
    private String delivery_No;
    private String billing_No;
	
}
