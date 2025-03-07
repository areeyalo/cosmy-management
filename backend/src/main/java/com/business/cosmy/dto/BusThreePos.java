package com.business.cosmy.dto;
import com.fasterxml.jackson.annotation.JsonInclude;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class BusThreePos {
    private String threePos;
    private String busMain;
    private Integer productType;
}
