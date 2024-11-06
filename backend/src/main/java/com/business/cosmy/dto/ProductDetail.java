package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class ProductDetail {
    
    private String color;
    private String filePath;
    private List<CartItem> items;
    
}
