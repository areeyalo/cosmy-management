package com.business.cosmy.dto;

import java.util.List;

import com.business.cosmy.entity.ProductType;

import lombok.Data;

@Data
public class ProductTypeResponse {
    private Integer productTypeId;
    private String productTypeName;
    private String productTypeDesc;
    private Integer sort;
    private String flagDel;
    public long total;
    public List<ProductType> productTypeList;
}
