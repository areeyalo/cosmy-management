package com.business.cosmy.dto;

import lombok.Data;

@Data
public class ResponseDTO {
	
	private String message;
	private Integer totalSuccess;
	private Integer totalFail;
	private Integer stepId;
}
