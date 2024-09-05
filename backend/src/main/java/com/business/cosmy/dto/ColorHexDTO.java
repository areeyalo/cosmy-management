package com.business.cosmy.dto;

import lombok.Data;

@Data
public class ColorHexDTO {

    private Integer colorId;
    private String colorGroup;
    private String colorNameTh;
    private String colorNameEn;
    private String colorCode;
    private String colorCodeHex;
    private Boolean isIso;
    private String flagDel;
}
