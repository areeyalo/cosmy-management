package com.business.cosmy.dto;

import java.util.Date;
import lombok.Data;

@Data
public class ProductGroupCodeResponse {

    private Integer prodgrpCodeId;
    private String prodgrpCode;
    private String busName;
    private String flagDel;
    private Date createdOn;
    private String createdBy;
    private Integer productTypeId;
    private Integer sortIndex;

}