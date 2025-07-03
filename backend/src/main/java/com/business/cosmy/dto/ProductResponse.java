package com.business.cosmy.dto;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;

import lombok.Data;

@Data
public class ProductResponse {

    private Long productId;
    private String productName;
    private String productDesc;
    private BigDecimal priceExcvat;
    private BigDecimal priceIncvat;
    private String currency;
    private String currencyCode;
    private Integer productTypeId;
	private Date createdOn;
	private String createdBy;	
    private Date changedOn;
	private String changedBy;
    private String flagDel;
    private Integer unitId;
    private String building;
    private String floor;
    private String productTypeName;
    public long  total;
    public List<ProductDTO> productList;

}