package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class ReturnErrorDTO {

	 @JsonProperty("MATNR")
	    private String matnr;

	    @JsonProperty("WERKS")
	    private String werks;

	    @JsonProperty("LGORT")
	    private String lgort;

	    @JsonProperty("REQ_QUAN")
	    private double reqQuan;

	    @JsonProperty("AVAIL_QUAN")
	    private double availQuan;

	    @JsonProperty("SHORTAGE")
	    private double shortage;  

	    @JsonProperty("TAX")
	    private String tax;

	    @JsonProperty("ACCT")
	    private String acct;

	    @JsonProperty("REMARK")
	    private String remark;
}
