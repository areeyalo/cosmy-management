package com.business.cosmy.dto;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;

import com.business.cosmy.entity.CupSizes;

import lombok.Data;

@Data
public class ProductDTO {

    private Long productId;
    private String productName;
    private String productDesc;
    private BigDecimal priceExcvat;
    private BigDecimal priceIncvat;
    private String currency;
    private String currencyCode;
    private Integer productTypeId;
    private Date createdOn;
    private String createdBy;
    private Date changedOn;
    private String changedBy;
    private String flagDel;
    private Integer unitId;
    private String building;
    private String floor;
    private String productTypeName;
    private String busName;

    private List<CupSizes> otherCupSize;

    private Long imageId;
    private Integer imageNo;
    private String fileName;
    private String filePath;
    private String flagImageDel;
    private Integer imageHead;
    private String colorCode;
    private String hexColorCode;
}
