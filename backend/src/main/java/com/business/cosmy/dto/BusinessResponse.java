package com.business.cosmy.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.business.cosmy.entity.ProductGroupCode;

import lombok.Data;

@Data
public class BusinessResponse {

    public Integer busId;
    public String busName;
    public String busDesc;
    public Boolean flagDel;
    public Integer productTypeId;
    public String productTypeName;
    public String iSCalDSICOUNTRATE;
    public List<ProductGroupCode> listProductGroupCode;
    private String updatedBy;
	private LocalDateTime updatedOn;

}
