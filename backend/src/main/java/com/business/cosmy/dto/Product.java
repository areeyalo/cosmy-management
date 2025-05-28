package com.business.cosmy.dto;

import java.sql.Date;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;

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

