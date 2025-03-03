package com.business.cosmy.dto;

import java.util.List;
import lombok.Data;

@Data
public class ColorHexResponse {
    public Integer colorId;
    public String colorGroup;
    public String colorNameTh;
    public String colorNameEn;
    public String colorCode;
    public String colorCodeHex;
    public Boolean isIso;
    public String flagDel;
    public long total;
    public List<ColorHexDTO> colorHexList;
}
