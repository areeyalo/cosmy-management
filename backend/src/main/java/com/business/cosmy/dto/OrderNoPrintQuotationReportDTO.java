package com.business.cosmy.dto;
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
public class OrderNoPrintQuotationReportDTO {
    @JsonProperty("orderno")
    private String orderno;

    @JsonProperty("salesorderno")
    private String salesorderno;
     @JsonProperty("ref_id")
    private String ref_id;

     @JsonProperty("bus_name")
    private String bus_name;

      @JsonProperty("bus_desc")
    private String bus_desc;

     @JsonProperty("style")
    private String style;

    @JsonProperty("items")
    private String items;

     @JsonProperty("req_qty")
    private Integer req_qty;

     @JsonProperty("cf_qty")
    private Integer cf_qty;

     @JsonProperty("total_cf_qty")
    private Integer total_cf_qty;

     @JsonProperty("total_qty_discount")
    private Integer total_qty_discount;

    @JsonProperty("discount_rate")
    private Integer discount_rate;

    @JsonProperty("tot_qty")
    private Integer tot_qty;

    @JsonProperty("billing_no")
    private String billing_no;

   
    @JsonProperty("billing_date")
    private String billing_date;

    @JsonProperty("price")
    private BigDecimal price;

     @JsonProperty("price_incvat")
    private BigDecimal price_incvat;

    @JsonProperty("price_excvat")
    private BigDecimal price_excvat;

    @JsonProperty("ex_amount")
    private BigDecimal ex_amount;

     @JsonProperty("ex_discount")
    private BigDecimal ex_discount;

      @JsonProperty("ex_net")
    private BigDecimal ex_net;
    
      @JsonProperty("vat")
    private BigDecimal vat;

    @JsonProperty("total_amount")
    private BigDecimal total_amount;
    
    @JsonProperty("amount_excvat")
    private BigDecimal amount_excvat;

    @JsonProperty("totamount")
    private BigDecimal totamount;

}
