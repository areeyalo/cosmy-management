package com.business.cosmy.dto;

import lombok.Data;

@Data
public class ProductTypeDTO {

    private Long productTypeId;
    private String productTypeName;
    private String productTypeDesc;
    private Integer sort;
    private String flagDel;
}
