package com.business.cosmy.dto;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class MinMaxPrice {
    public BigDecimal minPrice;
    public BigDecimal maxPrice;
}
