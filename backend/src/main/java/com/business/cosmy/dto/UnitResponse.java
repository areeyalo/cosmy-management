package com.business.cosmy.dto;

import java.sql.Date;

import lombok.Data;

@Data
public class UnitResponse {

    public Integer unitId;
    public String unitName;
    public String unitSign;
    public Date createdOn;
    public String flagDel;
}
