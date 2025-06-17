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
@Table(name = "CMY_DEMAND_ORDER_D")
@Data
public class OrderDetail {
	
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "D_ORDER_ID")
    private Integer dOrderID;
    
    @Column(name = "ORDER_NO")
    private String orderNo;
    
    @Column(name = "SEQ_NO")
    private Integer seqNo;
    
    @Column(name = "STYLE")
    private String style;
    
    @Column(name = "CUP")
    private String cup;
    
    @Column(name = "SIZE")
    private String size;
    
    @Column(name = "COLOR")
    private String color;
    
    @Column(name = "REQ_QTY")
    private Integer reqQty;
    
    @Column(name = "STOCK_QTY")
    private Integer stockQty;
    
    @Column(name = "DISC_SEQ_NO")
    private Integer discSeqNo;
    
    @Column(name = "SHORT_STATUS")
    private String shortStatus;
    
    @Column(name = "SHORT_QTY")
    private Integer shortQty;
    
    @Column(name = "PRODUCT_ID")
    private Integer productId;
    
    @Column(name = "CHECK_STOCK_BY")
    private String checkStockBy;
    
    @Column(name = "CHECK_STOCK_ON")
    private Date checkStockOn;

     @Column(name = "REF_ID")
    private String refId;

}
