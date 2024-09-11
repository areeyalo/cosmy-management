package com.business.cosmy.dto;

import java.util.List;

import com.business.cosmy.entity.Company;

import lombok.Data;

@Data
public class CompanyResponse {

	    private Integer companyId;
	    private String companyName;
	    private String companyDesc;
	    private String companyCode;
	    private String flagDel;
	    private String parentCompany;
	    List<Company> subsidiaryCompany;
}
