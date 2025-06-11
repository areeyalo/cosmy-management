package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import java.util.List;

import lombok.Data;

@Data
public class SalesResponseText {

	private String orderNo;
    private String refId;
	private Integer discountRate;
	private String SO;
	private String DO;
	private String BO;
	private Integer reqQty;
	private Integer actualQty;
	private Double amount;
	private String status;
	private List<String> errorText;
	private int flagSuccess;
	private int flagError;	
	private int totalSuccess;
	private int totalError;
}
