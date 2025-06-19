package com.business.cosmy.dto;

import java.util.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CartItem {

    private Integer dOrderId;
	private Integer seqNo;
    private String cup;
    private String size;
    private String cupSap;
    private String sizeSap;
    private Integer reqQty;
    private Double price;
    private Integer stockQtyBgk5;
    private Integer stockQtyG;
    private Integer overReqQty;
    private String checkStockBy;
    private Date checkStockOn;
    private Integer orderReserved;
    private Integer actualQty;
    
    List<StockItem> stockItem;

}
