package com.business.cosmy.dto.delibill;

import java.util.List;

import com.business.cosmy.dto.salesOrder.SalesOrderResponse.TotalRecordDTO;
import com.fasterxml.jackson.annotation.JsonProperty;

public class return_deli {
    @JsonProperty("DELIVERY_NO_OUT")
    private List<Object> DELIVERY_NO_OUT;

    @JsonProperty("ORDER_ERR_MESG_OUT")
    private List<Object> ORDER_ERR_MESG_OUT;

    @JsonProperty("ORDER_SHORTAGE_OUT")
    private List<Object> ORDER_SHORTAGE_OUT;

    @JsonProperty("RETURN_DELI")
    private List<Object> RETURN_DELI;

    @JsonProperty("TOTAL_ERR_DELI")
    private TotalRecordDTO TOTAL_ERR_DELI;

    @JsonProperty("TOTAL_SUCC_DELI")
    private TotalRecordDTO TOTAL_SUCC_DELI;

    @JsonProperty("TOTAL_QTY_DELI")
    private TotalRecordDTO TOTAL_QTY_DELI;

    @JsonProperty("TOTAL_RECH_DELI")
    private TotalRecordDTO TOTAL_RECH_DELI;
}
