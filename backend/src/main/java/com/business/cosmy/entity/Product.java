package com.business.cosmy.entity;

import java.math.BigDecimal;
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
@Table(name = "CM_MAS_PRODUCTS")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PRODUCT_ID")
    private Long productId;

    @Size(max = 20)
    @Column(name = "PRODUCT_NAME")
    private String productName;

    @Size(max = 500)
    @Column(name = "PRODUCT_DESC")
    private String productDesc;

    // @Max(value=?) @Min(value=?)//if you know range of your decimal fields
    // consider using these annotations to enforce field validation
    @Column(name = "PRICE_EXCVAT")
    private BigDecimal priceExcvat;

    @Column(name = "PRICE_INCVAT")
    private BigDecimal priceIncvat;

    @Size(max = 5)
    @Column(name = "CURRENCY")
    private String currency;

    @Size(max = 3)
    @Column(name = "CURRENCY_CODE")
    private String currencyCode;

    @Column(name = "PRODUCT_TYPE_ID")
    private Integer productTypeId;

    @Size(max = 10)
    @Column(name = "BUILDING")
    private String building;

    @Size(max = 10)
    @Column(name = "FLOOR")
    private String floor;

    @Size(max = 10)
    @Column(name = "PICK_STORAGE")
    private String pickStorage;

    @Column(name = "CREATED_ON")
    private Date createdOn;

    @Size(max = 10)
    @Column(name = "CREATED_BY")
    private String createdBy;

    @Column(name = "CHANGED_ON")
    private Date changedOn;

    @Size(max = 10)
    @Column(name = "CHANGED_BY")
    private String changedBy;

    @Size(max = 1)
    @Column(name = "FLAG_DEL")
    private String flagDel;
}
