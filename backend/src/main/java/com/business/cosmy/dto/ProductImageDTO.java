package com.business.cosmy.dto;

import java.util.Date;
import java.util.List;

import lombok.Data;

@Data
public class ProductImageDTO {

    private Long imageId;
    private Long productId;
    private String productName;
    private Integer imageNo;
    private String fileName;
    private String filePath;
    private Integer imageHead;
    private String colorCode;
    private String hexColorCode;
	private Date createdOn;
	private String createdBy;
    private Date changedOn;
	private String changedBy;
    private String flagDel;
    String[] multipleFile;
    List<ProductImageDTO> otherImages;
}
