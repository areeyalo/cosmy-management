package com.business.cosmy.dto;

import lombok.Data;

@Data
public class ColorsDTO {

    private Integer colorId;
    private Long productId;
    private String colorCode;
    private String colorSap;
    private String colorDesc;
    private String hexColorCode;
    private String flagDel;
}
