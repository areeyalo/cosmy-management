package com.business.cosmy.dto.salesOrder.SaleOrderPrintPacking;

import java.math.BigDecimal;
import java.sql.Date;
import java.util.List;
import java.time.LocalDateTime;
import org.springframework.format.annotation.DateTimeFormat;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class SaleOrderPrintPackingDTO {

    @JsonProperty("orderno")
    private String orderno;

    @JsonProperty("salesorderno")
    private String salesorderno;
    @JsonProperty("deliveryno")
    private String deliveryno;

    @JsonProperty("billingno")
    private String billingno;

    @JsonProperty("totamount")
    private BigDecimal totamount;

    @JsonProperty("vat_amount")
    private BigDecimal vat_amount;

    @JsonProperty("total_inc_vat")
    private BigDecimal total_inc_vat;
    @JsonProperty("custsurename")
    private String custsurename;
    @JsonProperty("custname")
    private String custname;
    @JsonProperty("companyname")
    private String companyname;
    @JsonProperty("shipaddress")
    private String shipaddress;
     @JsonProperty("shipprovince")
    private String shipprovince;
     @JsonProperty("shipdistrict")
    private String shipdistrict;

    @JsonProperty("productcode")
    private String productcode;

    @JsonProperty("sizecolors")
    private String sizecolors;

    @JsonProperty("qty")
    private Integer qty;
    @JsonProperty("col1")
    private String col1;
    @JsonProperty("col2")
    private String col2;
    @JsonProperty("col3")
    private String col3;
    @JsonProperty("col4")
    private String col4;

    @JsonProperty("billingdate")
    private String billingdate;

    @JsonProperty("building")
    private String building;

    @JsonProperty("storage")
    private String storage;

    @JsonProperty("lot")
    private String lot;

    @JsonProperty("stge_loc")
    private String stge_loc;

    @JsonProperty("sortrow")
    private Long sortrow;

    @JsonProperty("floor")
    private String floor;

    @JsonProperty("timestamp")
    private String timestamp;

    @JsonProperty("name_business")
    private String name_business;

    @JsonProperty("name_approved")
    private String name_approved;
}
