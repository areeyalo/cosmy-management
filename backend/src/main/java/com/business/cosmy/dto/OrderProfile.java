package com.business.cosmy.dto;

import java.util.Date;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class OrderProfile {

	private String orderNo;
	private Integer customerId;
	private String custName;
	private String custSurname;
	private String shipNo;
	private String shipAddress;
	private String shipDistrict;
	private String shipProvince;
	private String shipPostcode;
	private String shipPhone;
	private Date orderDate;
	private Integer stepId;
	private Integer stepId_group;
	private List<Product> products;
	private List<DiscountRateOrder> discountData;
	private List<DiscountRateSummary> discountSummary;
}
