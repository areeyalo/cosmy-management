package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class Product {
	
    private Integer productId;
    private String productName;
    private Integer productTypeId;
    private String productTypeName;
    // private String checkStockBy;
    // private Date checkStockOn;
    List<ProductDetail> productDetails;
    
}

