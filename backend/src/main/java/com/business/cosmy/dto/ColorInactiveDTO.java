package com.business.cosmy.dto;

import java.math.BigInteger;
import java.time.LocalDateTime;

import lombok.Data;

@Data
public class ColorInactiveDTO {
    
    private Integer inactiveId;
    private BigInteger productId;
    
    private String colorCode;
    private String inactive;
    private LocalDateTime created_On;
    private String created_By;
}
