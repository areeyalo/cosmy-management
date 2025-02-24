package com.business.cosmy.entity;

import java.sql.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "CM_LOG_TOKEN")
@Data
public class CosmyLogToken {

    @Id
    @Column(name = "LOG_ID")
    private String logId;

    @Column(name = "USERNAME")
    private String username;

    @Column(name = "ACCESS_TOKEN")
    private String accessToken;

    @Column(name = "TOKEN_TYPE")
    private String tokenType;
             
    @Column(name = "EXPIRES_IN")
    private int expiresIn;

    @Column(name = "REFRESH_TOKEN")
    private String refreshToken;

    @Column(name = "CLIENT_ID")
    private String clientId;
 
    @Column(name = "ISSUED")
    private Date issued;    
    
    @Column(name = "EXPIRES")
    private Date expires;

    @Column(name = "TIME_STAMP")
    private Date timeStamp;
}
