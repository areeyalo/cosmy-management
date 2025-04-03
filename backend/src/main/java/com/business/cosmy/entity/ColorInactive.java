package com.business.cosmy.entity;

import java.math.BigInteger;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "CM_MAS_COLOR_INACTIVE")
@Data
public class ColorInactive {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "INACTIVE_ID")
    private Integer inactiveId;

    @Column(name = "PRODUCT_ID")
    private BigInteger productId;

    @Column(name = "COLOR_CODE")
    private String colorCode;

    @Column(name = "INACTIVE")
    private String inactive;

    @Column(name = "CREATED_ON")
    private LocalDateTime created_On;

    @Column(name = "CREATED_BY")
    private String created_By;
    
}
