package com.business.cosmy.dto.delibill;

import java.util.List;

import com.business.cosmy.dto.salesOrder.SalesOrderResponse.ReturnMessageDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.TotalRecordDTO;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)

public class return_bill {
    @JsonProperty("DOCNO_OUT")
    private List<Object> DOCNO_OUT;

    @JsonProperty("ERROR")
    private List<Object> ERROR;

    @JsonProperty("SUCCESS")
    private List<Object> SUCCESS;

    @JsonProperty("RETURN_BILL")
    private List<ReturnMessageDTO> RETURN_BILL;

    @JsonProperty("TOTAL_ERR_BILL")
    private TotalRecordDTO TOTAL_ERR_BILL;

    @JsonProperty("TOTAL_SUCC_BILL")
    private TotalRecordDTO TOTAL_SUCC_BILL;

    @JsonProperty("TOTAL_QTY_BILL")
    private TotalRecordDTO TOTAL_QTY_BILL;

    @JsonProperty("TOTAL_RECH_BILL")
    private TotalRecordDTO TOTAL_RECH_BILL;
}
