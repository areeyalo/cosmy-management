package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class OrderResponse {
	
    public long  total;
    public List<OrderDTO> orderList;
    
    
}
