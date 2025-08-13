package com.business.cosmy.entity;

import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Entity
@Table(name = "CM_MAS_BUSINESS")
public class Business {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "BUS_ID")
    private Integer busId;

    @Size(max = 20)
    @Column(name = "BUS_NAME")
    private String busName;

    @Size(max = 100)
    @Column(name = "BUS_DESC")
    private String busDesc;

    @Column(name = "FLAG_DEL")
    private Boolean flagDel;
    
    @Column(name = "PRODCUT_TYPE_ID")
    private Integer prodcutTypeId;

   // private List<ProductGroupCode> productGroupCodeList;

}
