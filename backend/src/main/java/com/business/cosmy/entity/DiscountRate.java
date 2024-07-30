package com.business.cosmy.entity;

import java.util.List;

import org.hibernate.annotations.Filter;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "CM_MAS_DISCOUNTRATES")
@Data
public class DiscountRate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "DISC_ID")
    private Integer discId;

    @Column(name = "LOT_NO")
    private Integer lotNo;

    @Column(name = "DISC_SEQ_ID")
    private Integer discSeqId;

    @Column(name = "DISC_SEQ_CYCLE")
    private String discSeqCycle;

    @Column(name = "CONTRACT_ID", insertable = false, updatable = false)
    private Integer contractId;

    @Column(name = "DISC_MIN_ITEM")
    private Integer discMinItem;

    @Column(name = "DISC_MAX_ITEM")
    private Integer discMaxItem;

    @Column(name = "DISC_PER_RATE")
    private Double discPerRate;

    @Column(name = "ACTIVE")
    private Integer active;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "CONTRACT_ID", referencedColumnName = "CONTRACT_ID")
    private Contracts contracts;

}
