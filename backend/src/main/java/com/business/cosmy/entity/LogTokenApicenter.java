package com.business.cosmy.entity;

import java.math.BigInteger;
import java.sql.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Entity
@Table(name = "CM_LOG_TOKEN")
@Data
public class LogTokenApicenter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
     @Column(name = "LOG_ID")
    private String logId;

    @Size(max = 50)
    @Column(name = "USERNAME")
    private String username;

    @Size(max = 2147483647)
    @Column(name = "ACCESS_TOKEN")
    private String accessToken;

    @Size(max = 50)
    @Column(name = "TOKEN_TYPE")
    private String tokenType;

    @Column(name = "EXPIRES_IN")
    private BigInteger expiresIn;

    @Size(max = 500)
    @Column(name = "REFRESH_TOKEN")
    private String refreshToken;

    @Size(max = 200)
    @Column(name = "CLIENT_ID")
    private String clientId;

    @Column(name = "ISSUED")
    private Date issued;

    @Column(name = "EXPIRES")
    private Date expires;

    @Column(name = "TIME_STAMP")
    private Date timeStamp;

}
    
