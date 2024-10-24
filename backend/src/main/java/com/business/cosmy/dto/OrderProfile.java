package com.business.cosmy.dto;

import java.util.Date;
import java.util.List;

import lombok.Data;

@Data
public class OrderProfile {

	private String orderNo;
	private Integer customerId;
	private String custName;
	private String custSurname;
	private String shipAddress;
	private String shipDistrict;
	private String shipProvince;
	private String shipPostcode;
	private String shipPhone;
	private Date orderDate;
	private Integer stepId;
	private List<Product> products;
}
