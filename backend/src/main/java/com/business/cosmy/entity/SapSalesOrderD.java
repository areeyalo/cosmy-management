package com.business.cosmy.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Entity
@Table(name = "CM_SAP_SALES_ORDER_D")
@Data
public class SapSalesOrderD {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "SALES_ITEM_ID")
    private Integer salesItemId;

    @Column(name = "SALES_ID")
    private Integer salesId;

    @Size(max = 50)
    @Column(name = "ORDER_NO")
    private String orderNo;

    @Size(max = 50)
    @Column(name = "REF_ID")
    private String refId;

    @Size(max = 50)
    @Column(name = "OPERATION")
    private String operation;

    @Size(max = 50)
    @Column(name = "SALES_NUMBER")
    private String salesNumber;

    @Size(max = 50)
    @Column(name = "ITEM_NUMBER")
    private String itemNumber;

    @Size(max = 50)
    @Column(name = "MATERIAL")
    private String material;

    @Size(max = 50)
    @Column(name = "MAT_ENTRD")
    private String matEntrd;

    @Size(max = 50)
    @Column(name = "MATL_GROUP")
    private String matlGroup;

    @Size(max = 50)
    @Column(name = "SHORT_TEXT")
    private String shortText;

    @Size(max = 50)
    @Column(name = "ITEM_CATEG")
    private String itemCateg;

    @Size(max = 50)
    @Column(name = "BASE_UOM")
    private String baseUom;

    @Size(max = 50)
    @Column(name = "SALES_UNIT")
    private String salesUnit;

    @Size(max = 50)
    @Column(name = "PLANT")
    private String plant;

    @Size(max = 50)
    @Column(name = "STGE_LOC")
    private String stgeLoc;

    @Size(max = 50)
    @Column(name = "SHIP_POINT")
    private String shipPoint;

    @Size(max = 50)
    @Column(name = "PROFIT_CTR")
    private String profitCtr;

    @Size(max = 50)
    @Column(name = "DIVISION")
    private String division;

    @Size(max = 50)
    @Column(name = "CURRENCY")
    private String currency;

    @Column(name = "NET_VALUE")
    private BigDecimal netValue;

    @Column(name = "NET_PRICE")
    private BigDecimal netprice;

    @Column(name = "DISC_TOTAL")
    private BigDecimal discTotal;

    @Column(name = "DISC_PRICE")
    private BigDecimal discPrice;

    @Column(name = "COST")
    private BigDecimal cost;

    @Column(name = "SUB_TOTAL")
    private BigDecimal subTotal;

    @Column(name = "TAX_AMOUNT")
    private BigDecimal taxAmount;

    @Column(name = "REQ_QTY")
    private Integer reqQty;

    @Column(name = "CUM_CF_QTY")
    private Integer cumCfQty;

    @Column(name = "EXCH_RATE")
    private Integer exchRate;

    @Size(max = 50)
    @Column(name = "EAN_UPC")
    private String eanUpc;

    @Size(max = 50)
    @Column(name = "CASH_DISC")
    private String cashDisc;

    @Size(max = 50)
    @Column(name = "MAT_PR_GRP")
    private String matPrGrp;

    @Size(max = 50)
    @Column(name = "ACCT_ASSGT")
    private String acctAssgt;

    @Size(max = 50)
    @Column(name = "CREATED_BY")
    private String createdBy;

    @Size(max = 50)
    @Column(name = "CREATED_DATE")
    private String createdDate;

    @Size(max = 50)
    @Column(name = "CREATED_TIME")
    private String createdTime;

}
