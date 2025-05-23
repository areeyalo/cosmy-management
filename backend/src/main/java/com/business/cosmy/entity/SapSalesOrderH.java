package com.business.cosmy.entity;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Entity
@Table(name = "CM_SAP_SALES_ORDER_H")

public class SapSalesOrderH {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "SALES_ID")
    private Integer salesId;

    @Size(max = 50)
    @Column(name = "ORDER_NO")
    private String orderNo;

    @Size(max = 50)
    @Column(name = "REF_ID")
    private String refId;

    @Column(name = "DISCOUNT_RATE")
    private int discountRate;

    @Size(max = 50)
    @Column(name = "SALES_ORDER_NO")
    private String salesOrderNo;

    @Column(name = "SALES_ORDER_DATE")
    private Date salesOrderDate;

    @Size(max = 50)
    @Column(name = "DELIVERY_NO")
    private String deliveryNo;

    @Column(name = "DELIVERY_DATE")
    private Date deliveryDate;

    @Size(max = 50)
    @Column(name = "BILLING_NO")
    private String billingNo;

    @Column(name = "BILLING_DATE")
    private Date billingDate;

    @Column(name = "TOT_QTY")
    private Integer totQty;

    @Column(name = "TOT_AMOUNT")
    private Double totAmount;

    @Size(max = 10)
    @Column(name = "CREATED_BY")
    private String createBy;

    @Column(name = "CREATED_DATE")
    private Date createDate;
}
