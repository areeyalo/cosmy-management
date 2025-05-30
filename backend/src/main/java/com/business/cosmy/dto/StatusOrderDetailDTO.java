package com.business.cosmy.dto;

import java.util.Date;

import lombok.Data;

@Data
public class StatusOrderDetailDTO {
    private String orderNo;
    private String style;
    private String cup;
    private String size;
    private String color;
    private String checkStockBy;
    private Date checkStockOn;
}
