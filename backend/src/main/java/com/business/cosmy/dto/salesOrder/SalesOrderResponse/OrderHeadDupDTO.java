package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import lombok.Data;

@Data
public class OrderHeadDupDTO {

	private String MANDT;
    private String WORDNO;
    private String WORDDATE;
    private String KUNNR;
    private String WEBGRP;
    private String VBELN;
    private double TOTQTY;
    private double TOTAMT;
    private String ERDAT;
    private String ERNAM;
    private String ERZET;
    private double TOTCOST;
    private String HEAD_ID;
    private String REF_ID;
    private String DONUM;
    private String BONUM;
    private String BATCH;
    private String CHUTE;
}
