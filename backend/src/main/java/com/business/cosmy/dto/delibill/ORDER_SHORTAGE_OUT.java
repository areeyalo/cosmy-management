package com.business.cosmy.dto.delibill;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class ORDER_SHORTAGE_OUT {

    @JsonProperty("VBELN")
    private String salesOrder;

    @JsonProperty("MATNR")
    private String material;

    @JsonProperty("WERKS")
    private String plant;

    @JsonProperty("LGORT")
    private String storage;

    @JsonProperty("BAL_QTY")
    private int unrestrictedStock;
}
