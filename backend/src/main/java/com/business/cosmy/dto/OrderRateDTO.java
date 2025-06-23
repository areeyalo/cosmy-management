package com.business.cosmy.dto;

import java.math.BigInteger;
import java.util.Date;

import lombok.Data;

@Data
public class OrderRateDTO {
	
	private BigInteger rowId;
	private Integer orderId;
	private Integer dOrderId;
	private String orderNo;
	private String refId;
	private Integer seqNo;
	private Integer seqNoNew;
	private String itemCode;
	private Integer reqQty;
	private Integer checkQty;
	private Integer stockQty;
	private Date createdDate;
	private Integer checkStock;
	private Double discountRate;
	private Date updatedStockDate;
	private String updatedStockBy;
	private Date updatedDiscountDate;
	private String updatedDiscountBy;
	
}
