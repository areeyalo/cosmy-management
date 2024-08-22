package com.business.cosmy.dto;

import lombok.Data;

@Data
public class DiscountRateDTO {

    private Integer discId;
    private Integer lotNo;
    private Integer discSeqId;
    private String discSeqCycle;
    private Integer contractId;
    private Integer discMinItem;
    private Integer discMaxItem;
    private Double discPerRate;
    private Integer active;
    private ContractDTO contracts;
}
