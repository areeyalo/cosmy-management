package com.business.cosmy.entity;

import org.hibernate.annotations.FilterDef;

import com.fasterxml.jackson.annotation.JsonInclude;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "CM_TWC_USER_BUSINESS_LIST")
@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
@FilterDef(name="filterFlag", defaultCondition="FLAG_DEL = '0'")
public class TwcUserBusiness {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Integer Id;

    @Column(name = "EMP_ID")
    private String empId;

    @Column(name = "BUS_NAME")
    private String busName;

    @Column(name = "CREATED_ON")
    private String createdOn;

    @Column(name = "CREATED_BY")
    private String createdBy;

    @Column(name = "CHANGED_ON")
    private String changedOn;

    @Column(name="CHANGED_BY")
    private String changedBy;

    @Column(name="FLAG_DEL")
    private Boolean flagDel;

}
