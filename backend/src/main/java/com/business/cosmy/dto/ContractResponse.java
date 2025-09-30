package com.business.cosmy.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.business.cosmy.entity.Company;

import lombok.Data;

@Data
public class ContractResponse {
	
	 	private Integer contractId;
	    private Integer companyId;
	    private String contractStart;
	    private String contractEnd;
	    private Integer active;
	    private LocalDateTime lastChangedOn;
	    private String lastChangedBy;
	    private Integer postponeFlag;
	    private Company company;
	    List<DiscountRateDTO> discountRate;
	    private Integer totalQty;
	    private Integer totalPerRate;
}
