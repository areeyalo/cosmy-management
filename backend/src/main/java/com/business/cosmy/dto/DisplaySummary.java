package com.business.cosmy.dto;

import lombok.Data;

@Data
public class DisplaySummary {

	private Integer discountRate;
	private Double discTotal;
	private Double discPrice;
	private Double vatTotal;
	private Double netAmtExcTotal;
	private Double netAmtIncTotal;
}
