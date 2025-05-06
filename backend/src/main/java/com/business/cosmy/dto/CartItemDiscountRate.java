package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class CartItemDiscountRate {

	private Integer seqNo;
    private String cup;
    private Integer size;
    private String cupSap;
    private Integer sizeSap;
    private Integer qty;
    private Double price;
    private Double discountPrice;
    private Double totalPrice;
    private String checkStock;
    List<StockItem> stockItem;

}
