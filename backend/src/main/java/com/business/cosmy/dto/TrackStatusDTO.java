package com.business.cosmy.dto;

import java.math.BigDecimal;
import java.sql.Date;
import java.time.LocalDateTime;
import java.util.List;

import com.business.cosmy.entity.SapSalesOrderH;

import lombok.Data;

@Data
public class TrackStatusDTO {
    private Integer orderId;
    private String orderNo;
    private Date createdDate;
    private LocalDateTime orderDate;
    private BigDecimal amount;
    private Integer salesOrderNO;

    private String sales_No;
    private String delivery_No;
    private String billing_No;

    private String custName;
    private String custSurname;

    private Integer stepId;
    private Integer stepId_group;
    
    List<SapSalesOrderH> salesOrder;
    List<StepListDTO> stepList;

}
