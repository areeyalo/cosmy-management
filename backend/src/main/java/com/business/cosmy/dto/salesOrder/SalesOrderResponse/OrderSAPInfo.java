package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)

public class OrderSAPInfo {

	@JsonProperty("ORDER_ID")
	private String orderId;

	@JsonProperty("ORDER_NO")
	private String orderNo;

	@JsonProperty("CUSTOMER_ID")
	private Integer customerId;

	@JsonProperty("STEP_ID")
	private Integer stepId;

	@JsonProperty("STATUS_ID")
	private String status;
	
	private List<DetailSAPData> detailData; 

    public void setDetailData(List<DetailSAPData> detail) {
        detailData = detail;
    }



}
