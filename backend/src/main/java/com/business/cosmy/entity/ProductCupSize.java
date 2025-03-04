package com.business.cosmy.entity;

import java.math.BigInteger;
import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "CM_MAS_CUP_SIZES")
@Data
public class ProductCupSize {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "CUP_SIZE_ID")
    private BigInteger cupSizeId;

    @Column(name = "PRODUCT_ID")
    private Integer productId;

    @Column(name = "CUP")
    private String cup;

    @Column(name = "CUP_SAP")
    private String cupSap;

    @Column(name = "SIZE")
    private String size;

    @Column(name = "SIZE_SAP")
    private String sizeSap;

    @Column(name = "PRICE")
    private Double price;

    @Column(name = "STOCK_QTY")
    private Integer stockQty;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "UPDATED_ON")
    private Date updatedOn;

    @Column(name = "FLAG_DEL")
    private String flagDel;
}

