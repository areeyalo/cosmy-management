package com.business.cosmy.entity;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "CM_MAS_CUSTOMER_PROFILES")
public class CustomerProfile {
	
	@Id
	@GeneratedValue(strategy= GenerationType.IDENTITY)
	@Column(name = "PROFILE_ID")
	private Integer profileId;
	
	@Column(name = "CUST_ID")
	private Integer custId;
	
	@Column(name = "COMPANY_CODE")
	private String companyCode;
	
	@Column(name = "CUST_NAME")
	private String custName;
	
	@Column(name = "CUST_SURNAME")
	private String custSurname;
	
	@Column(name = "CUST_NAME_EN")
	private String custNameEn;
	
	@Column(name = "CUST_SURNAME_EN")
	private String custSurnameEn;
	
	@Column(name = "ROLE")
	private String role;
	
	@Column(name = "FLAG_DEL")
	private String flagDel;
	
	@Column(name = "CREATED_ON")
	private Date createdOn;
	
	@Column(name = "CREATED_BY")
	private String createdBy;
	
	@Column(name = "UPDATED_ON")
	private Date updatedOn;
	
	@Column(name = "UPDATED_BY")
	private String updatedBy;
	
	@Column(name = "PHONE_NO")
	private String phoneNo;
	
	@Column(name = "LOCATION")
	private String location;
	
	@Column(name = "COMPANY_CODE_MEMBER")
	private String companyCodeMember;
	
	@Column(name = "DISTRICT")
	private String district;
	
	@Column(name = "PROVINCE")
	private String province;
	
	@Column(name = "POSTCODE")
	private String postcode;
}
