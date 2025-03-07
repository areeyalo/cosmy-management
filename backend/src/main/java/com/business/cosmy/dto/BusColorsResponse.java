package com.business.cosmy.dto;

import lombok.Data;

@Data
public class BusColorsResponse {
    public Long busColorId;
    public Integer busId;
    public String busName;
    public Short colorId;
    public String colorCode;
    public String colorCodeHex;
    public String flagDel;
    public long total;
}
