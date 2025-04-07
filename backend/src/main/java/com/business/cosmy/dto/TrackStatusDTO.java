package com.business.cosmy.dto;

import java.sql.Date;
import java.time.LocalDateTime;

import lombok.Data;

@Data
public class TrackStatusDTO {
    private Integer orderId;
    private String orderNo;
    private Date createdDate;
    private Date orderDate;
    private Integer amount;
    private Integer salesOrderNO;

    private String sO;
    private String dO;
    private String bO;

    private Boolean pending;
    private Boolean recieved;
    private Boolean confirmed;
    private Boolean calculated;
    private Boolean createSales;
    private Boolean createDelivery;
    private Boolean createBilling;
    private Boolean getDocFlow;
    private Boolean approved;
    private Boolean cancelled;


    private String custName;
    // private String custId;
    private String custSurname;

    private Integer stepId;
    private Integer stepId_group;

    private String user_id;
    private String name;
    private String surname;
    private Integer step_id;
    private LocalDateTime time_stamp;
    // private String flagDel;
  
    // List<Company> subsidiaryCompany;
    // ShippingAddress shippingAddress;
    
}
