package com.business.cosmy.dto;

import lombok.Data;

@Data
public class ShippingAddressDTO {
    
	private Integer shipNo;
	private String shipAddress;
	private String shipDistrict;
	private String shipProvince;
	private String shipPostcode;
	private String shipPhone;
    //private Integer companyId;
	private Integer companyId;
    private String mainAddress;
    //private String defaultAddressFlag;

}
