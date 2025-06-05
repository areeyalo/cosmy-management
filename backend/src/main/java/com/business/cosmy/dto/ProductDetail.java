package com.business.cosmy.dto;

import java.util.List;

import com.business.cosmy.dto.salesOrder.SalesOrderResponse.SalesItemDTO;
import com.fasterxml.jackson.annotation.JsonInclude;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ProductDetail {
    
    private String color;
    private String checkStockBy;
    private String checkStockOn;
    private String filePath;
    private Integer checkStock;
    private List<CartItemDiscountRate> itemRate;
    private List<CartItem> items;
    private List<SalesItemDTO> itemSales;
  
    
}
