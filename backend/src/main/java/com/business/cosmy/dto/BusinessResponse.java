package com.business.cosmy.dto;

import lombok.Data;

@Data
public class BusinessResponse {

    public Integer busId;
    public String busName;
    public String busDesc;
    public Boolean flagDel;
    public Integer productTypeId;

}
