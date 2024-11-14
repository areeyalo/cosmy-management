package com.business.cosmy.dto;
import lombok.Data;

@Data

public class ReqCompanyDTO {

    private Integer companyId;
    private String companyName;
    private String companyDesc;   
    private String flagDel;
    private String parentCompany;
    private String customerSAP;
    
	private Integer shipNo;
	private String shipAddress;
	private String shipDistrict;
	private String shipProvince;
	private String shipPostcode;
	private String shipPhone;

	private String companyCode;                     //ยังไม่ได้แก้
	
	private String defaultAddressFlag;
    private String mainAddress;

	private ShippingAddressDTO shippingAddress;
	private String empId;


}
