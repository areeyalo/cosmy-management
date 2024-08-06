package com.business.cosmy.dto;

import java.sql.Date;
import java.time.LocalDateTime;

import com.business.cosmy.entity.Company;

import lombok.Data;

@Data
public class ContractDTO {
	
    private Integer contractId;
    private String companyCode;
    private String contractStart;
    private String contractEnd;
    private Integer active;
    private LocalDateTime lastChangedOn;
    private String lastChangedBy;
    private Integer postponeFlag;
    Company company;
}
