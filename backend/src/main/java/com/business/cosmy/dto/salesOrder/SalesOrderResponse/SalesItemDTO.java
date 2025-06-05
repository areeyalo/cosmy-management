package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import java.util.List;

import com.business.cosmy.dto.StockItem;

import lombok.Data;

@Data
public class SalesItemDTO {

	private String refId;
	private String itemNumber;
	private String cup;
	private String size;
	private String cupSap;
	private String sizeSap;
	private int reqQty;
	private double subTotal;
	private double netValue;
	private double taxAmount;
	
	List<StockItem> stockItem;
}
