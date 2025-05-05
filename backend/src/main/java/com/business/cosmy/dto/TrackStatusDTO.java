package com.business.cosmy.dto;

import java.sql.Date;
import java.time.LocalDateTime;
import java.util.List;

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

    private String custName;
    private String custSurname;

    private Integer stepId;
    private Integer stepId_group;
    private List<StepListDTO> stepList;

}
