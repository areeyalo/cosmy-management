package com.business.cosmy.entity;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity 
@Table(name="CM_TOTAL_DISCOUNTED")
@Data
public class TotalOrderDiscounted {
	
	 	@Id
	    @GeneratedValue(strategy = GenerationType.AUTO)
	    @Column(name = "TD_ID")
	    private Integer tdId;

	    @Column(name = "DISC_ID")
	    private Integer discId;

	    @Column(name = "LOT_NO")
	    private Integer lotNo;
	    
	    @Column(name = "ORDER_NO")
	    private String orderNo;

	    @Column(name = "TOTAL_QTY")
	    private Integer totalQty;
	    
	    @Column(name = "DISC_PER_RATE")
	    private Double discPerRate;

	    @Column(name = "CREATED_ON")
	    private Date createdOn;
	    
	    @Column(name = "CREATED_BY")
	    private String createdBy;

	    @Column(name = "CONTRACT_ID")
	    private Integer contractId;

}
