package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class ContractPageDTO {

	public long  total;
	private List<ContractDTO> contractList;
}
