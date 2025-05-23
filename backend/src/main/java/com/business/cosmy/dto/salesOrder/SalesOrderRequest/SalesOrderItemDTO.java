package com.business.cosmy.dto.salesOrder.SalesOrderRequest;

import lombok.Data;

@Data
public class SalesOrderItemDTO {

	private String head_id;
	private String ref_id;
	private String ord_no;
	private String itemno;
	private String matname;
	private String matsize;
	private String matprice;
	private String matqty;
	private String matnr;
	private String discamt;
	private String discperc;
}
