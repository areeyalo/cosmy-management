package com.business.cosmy.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class BusinessDTO {

    public Integer busId;
    public String busName;
    public String busDesc;
    public Boolean flagDel;
    public Integer productTypeId;
    public String productTypeName;
    public String iSCalDSICOUNTRATE;
    private String updatedBy;
	private LocalDateTime updatedOn;

}
