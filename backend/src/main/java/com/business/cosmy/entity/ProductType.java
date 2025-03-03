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
@Table(name = "CM_MAS_PRODUCT_TYPE")
public class ProductType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PRODUCT_TYPE_ID")
    private Integer productTypeId;

    @Size(max = 100)
    @Column(name = "PRODUCT_TYPE_NAME")
    private String productTypeName;

    @Size(max = 100)
    @Column(name = "PRODUCT_TYPE_DESC")
    private String productTypeDesc;

    @Column(name = "SORT")
    private Integer sort;

    @Size(max = 1)
    @Column(name = "FLAG_DEL")
    private String flagDel;

    @Size(max = 1)
    @Column(name = "ISCal_DSICOUNT_RATE")
    private String iSCalDSICOUNTRATE;

}
