package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class BusinessGroupCodeResponse {

    public long total;
    public List<BusinessResponse> businessDTOs;

}
