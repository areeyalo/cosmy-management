package com.business.cosmy.dto;

import lombok.Data;

@Data
public class DashboardDTO {
	
	//TotalOrder
	private Integer stepId;
	private Integer totalOrder;
	private Double totalPrice;
	private Integer totalReqQty;
	
	//TopProduct
	private Integer no;
	private String style;
	private String fileName;
	private String filePath;
	private String colorCode;
	//private Integer totalReqQty;
	
	//TopStyle
	//private Integer no;
	//private String style;
	//private Integer totalReqQty;
	//private Double totalPrice;
	
	//TopSku
	//private Integer no;
	//private String style;
	private String cup;
	private String sizeSap;
	private String color;
	private String hexColorCode;
	//private Integer totalReqQty;
	//private Double totalPrice;
	
	//Total Product Type
	private String productTypeName;
	//private Integer totalReqQty;
	//private Double totalPrice;
}
