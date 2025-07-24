package com.business.cosmy.dto.salesOrder;

import java.util.List;

import com.business.cosmy.dto.salesOrder.SalesOrderResponse.OrderHeadOutDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.OrderItemOutDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.ReturnMessageDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.TotalRecordDTO;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)

public class SalesDocFlowResponseDTO {

	@JsonProperty("ORDER_HEAD_OUT")
	private List<OrderHeadOutDTO> ORDER_HEAD_OUT;

	@JsonProperty("ORDER_ITEM_OUT_RAW")
	private List<Object> ORDER_ITEM_OUT_RAW;

	@JsonProperty("ORDER_ITEM_OUT")
	private List<OrderItemOutDTO> ORDER_ITEM_OUT;

	@JsonProperty("RETURN")
	private List<ReturnMessageDTO> RETURN;

	@JsonProperty("TOTAL_SO")
	private TotalRecordDTO TOTAL_SO;

	@JsonProperty("TOTAL_RECH")
	private TotalRecordDTO TOTAL_RECH;

	@JsonProperty("TOTAL_RECI")
	private TotalRecordDTO TOTAL_RECI;

}
