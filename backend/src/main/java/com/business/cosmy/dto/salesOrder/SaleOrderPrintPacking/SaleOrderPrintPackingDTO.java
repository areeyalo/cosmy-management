package com.business.cosmy.dto.salesOrder.SaleOrderPrintPacking;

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

    @JsonProperty("productcode")
    private String productcode;

    @JsonProperty("sizecolors")
    private String sizecolors;

    @JsonProperty("qty")
    private int qty;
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
    @JsonProperty("sortrow")
    private Long sortrow;

    @JsonProperty("floor")
    private String floor;

    @JsonProperty("timestamp")
    private String timestamp;

}
