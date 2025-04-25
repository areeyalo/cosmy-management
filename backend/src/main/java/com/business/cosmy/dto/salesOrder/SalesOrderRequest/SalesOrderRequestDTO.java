package com.business.cosmy.dto.salesOrder.SalesOrderRequest;

import java.util.List;

import lombok.Data;

@Data
public class SalesOrderRequestDTO {

	private String head_id;
	private String ref_id;
	private String ord_no;
	private String ord_status;
	private String ord_return;
	private String cust_name;
	private String ord_date;
	private String payment_time;
	private String mat_price;
	private String custship_amt;
	private String total_amt;
	private String ship_addr1;
	private String ship_addr2;
	private String ship_addr3;
	private String ship_country;
	private String ship_city;
	private String ship_distr;
	private String ship_zipcode;
	private String ship_name;
	private String ship_phone;
	private String ship_type;
	private String ship_method;
	private String ord_type;
	private String pay_method;
	private String ship_date;
	private String tracking_no;
	private String ship_time;
	private String ord_timecomp;
	private String cust_comment;
	private String memo_txt;
	private String log_file_id;
	private String discamt;
	private String discperc;
	private String shipamt;
	private String kunnr;
	private String caltype;
	private String lgort;
	private String userid;
	private String salesgrp;
	private String channel;
	private String repeat_ord;
	private String voucher_name;
	private String username;
	private String lastname;
	private String tel_number;
	private String e_mail;
	private String batch;
	private String chute;
	private String batch_id;
	private String batch_name;
	
	List<SalesOrderItemDTO> list_obj_cmy_oritem;
	
}
