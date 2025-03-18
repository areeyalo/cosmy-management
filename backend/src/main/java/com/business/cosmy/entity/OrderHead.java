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
@Table(name = "CMY_DEMAND_ORDER_H")
@Data
public class OrderHead {

	@Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "ORDER_ID")
    private Integer orderId;
    
    @Column(name = "ORDER_NO")
    private String orderNo;
    
    @Column(name = "ORDER_DATE")
    private Date orderDate;
    
    @Column(name = "CUSTOMER_ID")
    private Integer customerId;
    
    @Column(name = "FILE_NAME")
    private String fileName;
    
    @Column(name = "CREATED_DATE")
    private String createdDate;
    
    @Column(name = "SEND_DATE")
    private Date sendDate;
    
    @Column(name = "UPDATED_DATE")
    private Date updatedDate;
    
    @Column(name = "UPDATED_BY")
    private String updatedBy;
    
    @Column(name = "STEP_ID")
    private Integer stepId;
    
    @Column(name = "APPV_USER_ID")
    private String appvUserID;
    
    @Column(name = "APPV_DATE")
    private Date appvDate;
    
    @Column(name = "STATUS_ID")
    private String statusId;
    
    @Column(name = "UPDATE_DATE_CHECK_QTY")
    private Date updateDateCheckQty;
    
    @Column(name = "UPDATE_BY_CHECK_QTY")
    private String updateByCheckQty;
    
    @Column(name = "UPDATE_DATE_CAL_DIS_RATE")
    private Date updateDateCalDisRate;
    
    @Column(name = "UPDATE_BY_CAL_DIS_RATE")
    private String updateByCalDisRate;
    
    @Column(name = "TOTAL_REQ_QTY")
    private Integer totalReqQty ;
    
    @Column(name = "TOTAL_ORDER_AMT_EXCVAT")
    private double totalOrderAmtExcVat;
    
    @Column(name = "TOTAL_ORDER_AMT_INCVAT")
    private double totalOrderAmtIncVat;

}
