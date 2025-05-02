package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class ApproveOrdersResponse {
    public long total;
    public List<ApproveOrdersDTO> approveOrdersList;
}
