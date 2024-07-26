package com.business.cosmy.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "CM_MAS_BUSINESS")
@Data
public class MasterBusiness {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "BUS_ID")
    private Integer busId;

    @Column(name = "BUS_NAME")
    private String busName;

    @Column(name = "BUS_DESC")
    private String busDesc;

    @Column(name = "FLAG_DEL")
    private Integer flagDel;

}
