package com.business.cosmy.dto;

import lombok.Data;

@Data
public class ProductTypeResponse {

    public Integer productTypeId;
    public String productTypeName;
    public String productTypeDesc;
    public Integer sort;
    public String flagDel;
    public String iSCalDSICOUNTRATE;
    
    public Integer typeCal;
    public Integer typeNocal;
}
