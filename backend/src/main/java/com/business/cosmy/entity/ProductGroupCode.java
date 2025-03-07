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

@Entity
@Table(name = "CM_MAS_PRODGRP_CODE")
@Data
public class ProductGroupCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PRODGRP_CODE_ID")
    private Integer prodgrpCodeId;

    @Size(max = 10)
    @Column(name = "PRODGRP_CODE")
    private String prodgrpCode;

    @Size(max = 20)
    @Column(name = "BUS_NAME")
    private String busName;

    @Size(max = 1)
    @Column(name = "FLAG_DEL")
    private String flagDel;

    @Column(name = "CREATED_ON")
    private Date createdOn;

    @Size(max = 50)
    @Column(name = "CREATED_BY")
    private String createdBy;

    @Column(name = "PRODUCT_TYPE_ID")
    private Integer productTypeId;
}
