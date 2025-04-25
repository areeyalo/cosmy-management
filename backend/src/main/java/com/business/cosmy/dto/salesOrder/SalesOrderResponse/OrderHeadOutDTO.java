package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class OrderHeadOutDTO {

	@JsonProperty("WORDNO")
    private String wordno;   

    @JsonProperty("SONUM")
    private String sonum;    

    @JsonProperty("DONUM")
    private String donum;     

    @JsonProperty("BONUM")
    private String bonum;    

    @JsonProperty("VBELN")
    private String vbeln;    

    @JsonProperty("KUNNR")
    private String kunnr; 

    @JsonProperty("WEBGRP")
    private String webgrp;   

    @JsonProperty("TOTQTY")
    private double totqty;  

    @JsonProperty("TOTAMT")
    private double totamt; 

    @JsonProperty("BNAME")
    private String bname;     

    @JsonProperty("MSG")
    private String msg;      

    @JsonProperty("TOTCOST")
    private double totcost;

    @JsonProperty("HEAD_ID")
    private String headId; 

    @JsonProperty("REF_ID")
    private String refId;     
}
