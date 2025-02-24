package com.business.cosmy.dto;

import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.ShippingAddress;

import lombok.Data;

@Data

public class ResCompanyDTO {
    private Company company;
    private ShippingAddress shippingAddress;
}
