package com.business.cosmy.dto;

import java.util.List;

import com.business.cosmy.entity.CupSizes;

import lombok.Data;

@Data
public class Product {

    private Integer productId;
    private String productName;
    private Integer productTypeId;
    private String productTypeName;
    List<ProductDetail> productDetails;
    List<CupSizes> otherCupSize;
}
