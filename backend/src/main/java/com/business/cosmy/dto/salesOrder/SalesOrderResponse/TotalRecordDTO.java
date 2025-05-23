package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class TotalRecordDTO {
	
	   @JsonProperty("TOT_REC") 
	   private int totRec; 
}
