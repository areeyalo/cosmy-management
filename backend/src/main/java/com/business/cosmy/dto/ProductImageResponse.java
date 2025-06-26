package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class ProductImageResponse {

    private Long imageId;
    private Integer imageNo;
    private String fileName;
    private String filePath;
    private String flagImageDel;
    private Integer imageHead;
    private String flagDel;;
    public long  total;
    public List<ProductImageDTO> imageList;
}
