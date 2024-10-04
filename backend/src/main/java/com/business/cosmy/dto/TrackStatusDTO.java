package com.business.cosmy.dto;

import lombok.Data;

@Data
public class TrackStatusDTO {
    private String orderID;
    private String dateCreated;
    private Integer total;
    private String salesOrderNO;
    private Boolean pending;
    private Boolean confirmed;
    private Boolean calculated;
    private Boolean createSales;
    private Boolean approved;
    private Boolean cancelled;

    
    private String custId;
    private Integer stepId;
}
