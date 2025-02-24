package com.business.cosmy.dto;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class MinMaxPrice {

    private Integer productId;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
}
