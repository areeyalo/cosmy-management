package com.business.cosmy.dto.salesOrder.SalesOrderResponse;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class OrderItemOutDTO {

    @JsonProperty("OPERATION")
    private String operation;

    @JsonProperty("SALES_NUMBER")
    private String sales_number;

    @JsonProperty("ITEM_NUMBER")
    private String item_number;

    @JsonProperty("MATERIAL")
    private String material;

    @JsonProperty("MAT_ENTRD")
    private String mat_entrd;

    @JsonProperty("MATL_GROUP")
    private String matl_group;

    @JsonProperty("SHORT_TEXT")
    private String short_text;

    @JsonProperty("ITEM_CATEG")
    private String item_categ;

    @JsonProperty("BASE_UOM")
    private String base_uom;

    @JsonProperty("SALES_UNIT")
    private String sales_unit;

    @JsonProperty("PLANT")
    private String plant;

    @JsonProperty("STGE_LOC")
    private String stge_loc;

    @JsonProperty("SHIP_POINT")
    private String ship_point;

    @JsonProperty("PROFIT_CTR")
    private String profit_ctr;

    @JsonProperty("DIVISION")
    private String division;

    @JsonProperty("CURRENCY")
    private String currency;

    @JsonProperty("NET_VALUE")
    private Double net_value;

    @JsonProperty("NET_PRICE")
    private Double net_price;

    @JsonProperty("DISC_TOTAL")
    private Double disc_total;

    @JsonProperty("DISC_PRICE")
    private Double disc_price;

    @JsonProperty("COST")
    private Double cost;

    @JsonProperty("SUB_TOTAL")
    private Double sub_total;

    @JsonProperty("TAX_AMOUNT")
    private Double tax_amount;

    @JsonProperty("REQ_QTY")
    private Integer req_qty;

    @JsonProperty("CUM_CF_QTY")
    private Integer cum_cf_qty;

    @JsonProperty("EXCH_RATE")
    private Integer exch_rate;

    @JsonProperty("EAN_UPC")
    private String ean_upc;

    @JsonProperty("CASH_DISC")
    private String cash_disc;

    @JsonProperty("MAT_PR_GRP")
    private String mat_pr_grp;

    @JsonProperty("ACCT_ASSGT")
    private String acct_assgt;

    @JsonProperty("CREATED_BY")
    private String created_by;

    @JsonProperty("CREATED_DATE")
    private String created_date;

    @JsonProperty("CREATED_TIME")
    private String created_time;

    private String order_no;
}
