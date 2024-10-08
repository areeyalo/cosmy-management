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
@Table(name = "CM_MAS_CUSTOMERS")
public class Customer {
	
	@Id
	@GeneratedValue(strategy= GenerationType.IDENTITY)
	@Column(name = "CUSTOMER_ID")
	private Integer customerId;
	
	@Column(name = "USERNAME")
	private String username;
	
	@Column(name = "PASSWORD")
	private String password;
	
	@Column(name = "ROLE")
	private String role;
	
	@Column(name = "EMAIL")
	private String email;
	
	@Column(name = "CREATED_AT")
	private Date createdAt;
	
	@Column(name = "UPDATED_AT")
	private Date updatedAt;
	
	@Column(name = "FLAG_DEL")
	private String flagDel;
	
	@Column(name = "COMPANY_CODE")
	private String companyCode;
	
	@Column(name = "CUST_NAME")
	private String custName;
	
	@Column(name = "CUST_SURNAME")
	private String custSurname;
	
	@Column(name = "COMPANY_ID")
	private Integer companyId;
	
}
