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
@Table(name = "CM_MAS_CUP_SIZES")
public class CupSizes {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "CUP_SIZE_ID")
    private Long cupSizeId;

    @Size(max = 4)
    @Column(name = "CUP")
    private String cup;

    @Size(max = 100)
    @Column(name = "CUP_DESC")
    private String cupDesc;

    @Size(max = 4)
    @Column(name = "SIZE")
    private String size;

    @Size(max = 100)
    @Column(name = "SIZE_DESC")
    private String sizeDesc;

    @Size(max = 1)
    @Column(name = "FLAG_DEL")
    private String flagDel;

    @Size(max = 10)
    @Column(name = "CUP_SAP")
    private String cupSap;

    @Size(max = 10)
    @Column(name = "SIZE_SAP")
    private String sizeSap;

    // @Max(value=?) @Min(value=?)//if you know range of your decimal fields
    // consider using these annotations to enforce field validation
    @Column(name = "PRICE_EXCVAT")
    private BigDecimal priceExcvat;

    @Column(name = "PRICE_INCVAT")
    private BigDecimal priceIncvat;

    @Column(name = "STOCK_QTY")
    private Integer stockQty;

    @Column(name = "UPDATED_ON")
    private Date updatedOn;

    @Column(name = "PRODUCT_ID")
    private Long productId;

}
