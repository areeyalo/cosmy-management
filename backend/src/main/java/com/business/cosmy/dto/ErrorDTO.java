package com.business.cosmy.dto;

import lombok.Data;

@Data
public class ErrorDTO {

    private Integer code;
    private String status;
    private String message;
}
