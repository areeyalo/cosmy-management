package com.business.cosmy.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Entity
@Table(name = "CM_MAS_BUS_COLORS")
@Data
public class BusColors {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "BUS_COLOR_ID")
    private Long busColorId;

    @Column(name = "BUS_ID")
    private Integer busId;
    
    @Column(name = "COLOR_ID")
    private Short colorId;

    @Size(max = 1)
    @Column(name = "FLAG_DEL")
    private String flagDel;
}
