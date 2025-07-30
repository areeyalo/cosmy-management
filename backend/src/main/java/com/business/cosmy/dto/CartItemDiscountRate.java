package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class CartItemDiscountRate {

    private Integer seqNo;
    private String cup;
    private String size;
    private String cupSap;
    private String sizeSap;
    private Integer qty;
    private Double priceExcVat;
    private Double priceSapExcVat;
    private Double priceSap;
    private Double netPrice;
    private Double priceIncVat;
    private Double discountPrice;
    private Double discountTotal;
    private Double totalPrice;
    private Double totalSap;
    private Double vatValue;
    private String checkStock;
    List<StockItem> stockItem;

}
