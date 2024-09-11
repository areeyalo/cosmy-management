package com.business.cosmy.dto;

import java.util.Date;

import lombok.Data;

@Data
public class CustomerDTO {
	
	private Integer customerId;
	private String username;
	private String password;
	private String role;
	private String email;
	private String companyCode;
	private String companyName;
	private String custName;
	private String custSurname;
	private String flagDel;
	private Date createdOn;
	private String createdBy;
	private Date updatedOn;
	private String updateBy;
	private String companyCodeMember;
	private String companyCodeMemberName;
	
	private String phoneNo;
	private String location;
	private String district;
	private String province;
	private String postcode;
}
