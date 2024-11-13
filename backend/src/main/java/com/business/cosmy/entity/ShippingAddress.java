package com.business.cosmy.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "CM_SHIPPING_ADDRESS")
@Data

public class ShippingAddress {
    
    @Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name="SHIP_NO")
	private Integer shipNo;
	
	@Column(name="SHIP_ADDRESS")
	private String shipAddress;
	
	@Column(name="SHIP_DISTRICT")
	private String shipDistrict;
	
	@Column(name="SHIP_PROVINCE")
	private String shipProvince;
	
	@Column(name="SHIP_POSTCODE")
	private String shipPostcode;
	
	@Column(name="SHIP_PHONE")
	private String shipPhone;
	
	@Column(name="COMPANY_ID")                       
	private Integer companyId;
	
	// @Column(name="DEFAULT_ADDRESS_FLAG")
	// private String defaultAddressFlag;

    @Column(name="MAIN_ADDRESS")
    private String mainAddress;

}
