package com.business.cosmy.dto;

import java.util.List;

import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.ShippingAddress;

import lombok.Data;

@Data
public class CompanyResponse {

	    private Integer companyId;
	    private String companyName;
	    private String companyDesc;
	    private String companyCode;
	    private String flagDel;
	    private Integer parentCompany;
		private String customerSAP;
	    List<Company> subsidiaryCompany;
		ShippingAddress shippingAddress;
}
