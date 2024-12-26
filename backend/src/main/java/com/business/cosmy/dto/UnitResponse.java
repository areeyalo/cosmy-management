package com.business.cosmy.dto;

import lombok.Data;

@Data
public class UnitResponse {
    private Integer unitId;
    private String unitName;
    private String unitSign;
    private String flagDel;
    public long total;
}
