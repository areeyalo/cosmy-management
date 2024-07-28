package com.business.cosmy.dto;

import lombok.Data;

@Data
public class TwcUserDTO {
    private String empId;
    private String empName;
    private String empSurname;
    private String empNameEn;
    private String empSurnameEn;
    private String role;
    private Integer flagDel;
    private String createdBy;
    private String updatedBy;

}
