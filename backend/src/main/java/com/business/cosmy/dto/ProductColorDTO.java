package com.business.cosmy.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ProductColorDTO {
    
    private Integer productId;	
	private String colorSap;
    private String colorCode;
    private String colorCodeHex;
	private String inactive;
}
