package com.business.cosmy.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.Data;

@Data
public class ProductResponse {
    private Long productId;
    private String productName;
    private String productDesc;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private String currency;
    private String currencyCode;
    private Integer productTypeId;
    private LocalDateTime createdOn;
    private String flagDel;
    public long total;
    public List<ProductDTO> productList;
}
