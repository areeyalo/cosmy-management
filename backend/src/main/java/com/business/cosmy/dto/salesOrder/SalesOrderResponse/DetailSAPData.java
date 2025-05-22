package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)

public class DetailSAPData {

	@JsonProperty("ORDER_NO")
	private String orderNo;

	@JsonProperty("DISCOUNT_RATE")
	private Integer discountRate;

	@JsonProperty("SALES_ORDER_NO")
	private String SO;

	@JsonProperty("DELIVERY_NO")
	private String DO;

	@JsonProperty("BILLING_NO")
	private String BO;

	@JsonProperty("TOT_QTY")
	private Integer reqQty;

	@JsonProperty("TOT_QTY")
	private Integer actualQty;

	@JsonProperty("TOT_AMOUNT")
	private Double amount;

	private String status;

	private List<String> errorText;
	private int totalSuccess;
	private int totalError;

}
