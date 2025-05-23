package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class SalesOrderResponseDTO {
	
	 	@JsonProperty("ORDER_HEAD_DUP")
	    private List<OrderHeadDupDTO> ORDER_HEAD_DUP;

	    @JsonProperty("ORDER_HEAD_ERR_OUT")
	    private List<Object> ORDER_HEAD_ERR_OUT;

	    @JsonProperty("ORDER_HEAD_OUT")
	    private List<OrderHeadOutDTO> ORDER_HEAD_OUT; 

	    @JsonProperty("ORDER_ITEM_OUT_RAW")
	    private List<Object> ORDER_ITEM_OUT_RAW;

		@JsonProperty("ORDER_ITEM_OUT")
	    private List<OrderItemOutDTO> ORDER_ITEM_OUT;

		@JsonProperty("ORDER_ITEM_ERR_OUT")
	    private List<Object> ORDER_ITEM_ERR_OUT;

	    @JsonProperty("RETURN")
	    private List<ReturnMessageDTO> RETURN;

	    @JsonProperty("RETURN_ERROR")
	    private List<ReturnErrorDTO> RETURN_ERROR;

	    @JsonProperty("RETURN_HEAD_ERR")
	    private List<Object> RETURN_HEAD_ERR;

	    @JsonProperty("TOTAL_SO")
	    private TotalRecordDTO TOTAL_SO;

	    @JsonProperty("TOTAL_DO")
	    private TotalRecordDTO TOTAL_DO;

	    @JsonProperty("TOTAL_BO")
	    private TotalRecordDTO TOTAL_BO;

	    @JsonProperty("TOTAL_DUP")
	    private TotalRecordDTO TOTAL_DUP;

	    @JsonProperty("TOTAL_ERR")
	    private TotalRecordDTO TOTAL_ERR;

	    @JsonProperty("TOTAL_RECH")
	    private TotalRecordDTO TOTAL_RECH;

	    @JsonProperty("TOTAL_RECI")
	    private TotalRecordDTO TOTAL_RECI;

		private String ORDER_NO;
		private String DISC_RATE;
}
