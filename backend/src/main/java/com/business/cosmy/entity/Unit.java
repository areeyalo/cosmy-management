package com.business.cosmy.entity;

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
@Table(name = "CM_MAS_UNIT")
@Data
public class Unit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "UNIT_ID")
    private Integer unitId;

    @Size(max = 50)
    @Column(name = "UNIT_NAME")
    private String unitName;

    @Size(max = 50)
    @Column(name = "UNIT_SIGN")
    private String unitSign;

    @Column(name = "CREATED_ON")
    private Date createdOn;

    @Size(max = 1)
    @Column(name = "FLAG_DEL")
    private String flagDel;

}
