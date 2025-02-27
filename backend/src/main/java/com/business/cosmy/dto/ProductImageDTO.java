package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class ProductImageDTO {

    private Long imageId;
    private Integer imageNo;
    private String fileName;
    private String filePath;
    private String flagImageDel;
    private Integer imageHead;
    private String colorCode;
    private String hexColorCode;
    private String flagDel;

    private Long productId;
    private String productName;
    private String flagNoImage;
    private List<ProductImageDTO> otherImages;
}
