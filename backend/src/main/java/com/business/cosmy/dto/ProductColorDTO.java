package com.business.cosmy.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ProductColorDTO {
    
    private Integer productId;
	//private String productName;
	// private Integer cupSizeId;
	// private String cup;
	// private String cupSap;
	// private String size;
	// private String sizeSap;
	private String colorSap;
	// private String itemCode;
	// private Integer price;
	// private Integer stockQty;
	
    private String colorCode;
    private String colorCodeHex;
	private String flagDel;
}
