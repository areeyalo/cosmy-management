package com.business.cosmy.entity;

import java.math.BigInteger;
import java.util.Date;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Entity
@Table(name = "LOG_STEP_DATA")
@Data
public class LogStepData {

    @Id
    @Column(name = "LOG_ID", columnDefinition = "uniqueidentifier")
    private UUID logId;
    
    @Size(max = 200)
    @Column(name = "USER_ID")
    private String userId;

    @Size(max = 200)
    @Column(name = "Name")
    private String name;

    @Size(max = 200)
    @Column(name = "SURNAME")
    private String surName;

    @Column(name = "ORDER_ID")
    private Integer orderId;

    @Column(name = "STEP_ID")
    private Integer stepId;

    @Column(name = "EXPIRES")
    private Date expires;

    @Column(name = "TIME_STAMP")
    private Date timeStamp;

}
