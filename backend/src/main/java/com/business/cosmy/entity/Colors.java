package com.business.cosmy.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Entity
@Table(name = "CM_MAS_COLORS")
@Data
public class Colors {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "COLOR_ID")
    private Long colorId;

    @Size(max = 5)
    @Column(name = "COLOR_CODE")
    private String colorCode;

    @Size(max = 2)
    @Column(name = "COLOR_SAP")
    private String colorSap;

    @Size(max = 100)
    @Column(name = "COLOR_DESC")
    private String colorDesc;

    @Size(max = 10)
    @Column(name = "HEX_COLOR_CODE")
    private String hexColorCode;

    @Size(max = 1)
    @Column(name = "FLAG_DEL")
    private String flagDel;

    @Column(name = "PRODUCT_ID")
    private Long productId;
}
