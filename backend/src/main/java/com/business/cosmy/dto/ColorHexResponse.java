package com.business.cosmy.dto;

import java.util.List;
import lombok.Data;

@Data
public class ColorHexResponse {
    private Integer colorId;
    private String colorGroup;
    private String colorNameTh;
    private String colorNameEn;
    private String colorCode;
    private String colorCodeHex;
    private Boolean isIso;
    private String flagDel;
    public long total;
    public List<ColorHexDTO> colorHexList;
}
