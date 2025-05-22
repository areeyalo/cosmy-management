package com.business.cosmy.dto.delibill;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)

public class DeliBillResponseDTO {

	@JsonProperty("order_number")
	private String order_number;

	@JsonProperty("sales_number")
	private String sales_number;

	@JsonProperty("delivery_number")
	private String delivery_number;

	@JsonProperty("billing_number")
	private String billing_number;

	@JsonProperty("response_text")
	private String response_text;

	@JsonProperty("return_deli")
	private return_deli return_deli;

	@JsonProperty("return_bill")
	private return_bill return_bill;

}
