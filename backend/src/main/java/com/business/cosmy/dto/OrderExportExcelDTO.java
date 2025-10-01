package com.business.cosmy.dto;

import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class OrderExportExcelDTO {
    @JsonProperty("orderno")
    private String orderno;

    @JsonProperty("sales_number")
    private String sales_number;
    
    @JsonProperty("billing_date")
    private String billing_date;

    @JsonProperty("billing_no")
    private String billing_no;

     @JsonProperty("style")
    private String style;

    @JsonProperty("total_cf_qty")
    private Integer total_cf_qty;

     @JsonProperty("total_price_incvat")
    private BigDecimal total_price_incvat;

    @JsonProperty("total_price_excvat")
    private BigDecimal total_price_excvat;

     @JsonProperty("amount_excvat")
    private BigDecimal amount_excvat;

    @JsonProperty("amount_incvat")
    private BigDecimal amount_incvat;

    @JsonProperty("predisc10")
    private BigDecimal predisc10;

    @JsonProperty("discount_rate")
    private Integer discount_rate;

}
