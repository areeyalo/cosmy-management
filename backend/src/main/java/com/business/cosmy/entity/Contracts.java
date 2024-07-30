package com.business.cosmy.entity;

import java.sql.Date;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "CM_MAS_CONTRACTS")
@Data
public class Contracts {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "CONTRACT_ID")
    private Integer contractId;

    @Column(name = "CUSTOMER_CODE", insertable = false, updatable = false)
    private String customerCode;

    @Column(name = "CONTRACT_START")
    private Date contractStart;
    
    @Column(name = "CONTRACT_END")
    private Date contractEnd;
    
    @Column(name = "ACTIVE")
    private Integer active;

    @Column(name = "LASTCHANGED_ON")
    private LocalDateTime lastChangedOn;

    @Column(name = "LASTCHANGED_BY")
    private String lastChangedBy;

    @Column(name = "POSTPONE_FLAG")
    private Integer postponeFlag;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "CUSTOMER_CODE", referencedColumnName = "COMPANY_CODE")
    private Company company;
}
    
