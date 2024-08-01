package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class CustomerResponse {

	    public long  total;
	    public List<CustomerDTO> customerList;
}
