package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class OrderHeadDupDTO {

    @JsonProperty("MANDT")
    private String mandt;

    @JsonProperty("WORDNO")
    private String wordno;

    @JsonProperty("WORDDATE")
    private String worddate;

    @JsonProperty("KUNNR")
    private String kunnr;

    @JsonProperty("WEBGRP")
    private String webgrp;

    @JsonProperty("VBELN")
    private String vbeln;

    @JsonProperty("TOTQTY")
    private int totqty;

    @JsonProperty("TOTAMT")
    private double totamt;

    @JsonProperty("ERDAT")
    private String erdat;

    @JsonProperty("ERNAM")
    private String ernam;

    @JsonProperty("ERZET")
    private String erzet;

    @JsonProperty("TOTCOST")
    private double totcost;

    @JsonProperty("HEAD_ID")
    private String head_id;

    @JsonProperty("REF_ID")
    private String ref_id;

    @JsonProperty("DONUM")
    private String donum;

    @JsonProperty("BONUM")
    private String bonum;

    @JsonProperty("BATCH")
    private String batch;

    @JsonProperty("CHUTE")
    private String chute;

    @JsonProperty("MATNR")
    private String matnr;
}
