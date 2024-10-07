package com.business.cosmy.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "CM_MAS_COMPANY")
@Data
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "COMPANY_ID")
    private Integer companyId;

    @Column(name = "COMPANY_NAME")
    private String companyName;

    @Column(name = "COMPANY_DESC")
    private String companyDesc;

    @Column(name = "COMPANY_CODE")
    private String companyCode;
    
    @Column(name = "FLAG_DEL")
    private String flagDel;
    
    @Column(name = "PARENT_COMPANY")
    private String parentCompany;
    
    @Column(name = "CUSTOMER_SAP")
    private String customerSap;
    
    @Column(name = "SHIP_NO")
    private Integer shipNo;
}
