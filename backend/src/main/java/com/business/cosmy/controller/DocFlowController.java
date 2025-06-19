package com.business.cosmy.controller;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.delibill.DeliBillRequestDTO;
import com.business.cosmy.dto.delibill.DocFlowResponseDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.SalesResponseText;
import com.business.cosmy.entity.OrderHead;
import com.business.cosmy.entity.SapSalesOrderH;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.DeliveryBillingService;
import com.business.cosmy.services.OrderService;
import com.business.cosmy.services.SalesOrderService;
import com.business.cosmy.services.SapDocFlowService;
import com.business.cosmy.services.StepService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/docflow")
public class DocFlowController {

	@Autowired
	private SalesOrderService salesOrderService;

	@Autowired
	DeliveryBillingService deliveryBillingService;

	@Autowired
	private OrderService orderService;

	@Autowired
	private SapDocFlowService sapDocFlowService;

	@Autowired
	private StepService stepService;

	@PostMapping("/updatebill")
	public List<SalesResponseText> actualRunGetDocFlow(@RequestBody OrderHead orhead,
			@RequestParam String empId) throws Exception {
		try {

			int docflow_err = 0;
			orhead = orderService.findOrderHeadByOrderNo(orhead.getOrderNo());

			List<SapSalesOrderH> request = new ArrayList<SapSalesOrderH>();
			request = salesOrderService.findOrderDataForGetDocFlow(orhead.getOrderNo());

			List<SalesResponseText> return_docflow = new ArrayList<SalesResponseText>();

			for (SapSalesOrderH req : request) {

				SalesResponseText txt = new SalesResponseText();
				List<String> err_txt = new ArrayList<String>();

				txt.setOrderNo(req.getOrderNo());
				txt.setRefId(req.getRefId());
				txt.setSO(req.getSalesOrderNo());
				txt.setActualQty(req.getTotQty());
				txt.setReqQty(req.getTotQty());
				txt.setAmount(req.getTotAmount());
				txt.setDiscountRate(req.getDiscountRate());

				// 4. create delivery & billing
				DeliBillRequestDTO deli_rq = new DeliBillRequestDTO();
				deli_rq.setOrd_no(req.getRefId());
				deli_rq.setSo_no(req.getSalesOrderNo());

				List<DeliBillRequestDTO> list_rq = new ArrayList<>();
				list_rq.add(deli_rq);
				List<DocFlowResponseDTO> list_res = sapDocFlowService.getSapDocFlow(list_rq);

				for (DocFlowResponseDTO doc_res : list_res) {

					if (!doc_res.getDLNUM().equals("")) {
						txt.setDO(doc_res.getDLNUM());
					}
					if (!doc_res.getBLNUM().equals("")) {
						txt.setBO(doc_res.getBLNUM());
					}

					if (!doc_res.getDLNUM().equals("") && !doc_res.getBLNUM().equals("")) {
						deliveryBillingService.updateDeliveryBilling(
								doc_res.getWORDNO(),
								doc_res.getSONUM(),
								doc_res.getDLNUM(),
								doc_res.getBLNUM());
					} else {
						docflow_err++;

						if (doc_res.getDLNUM().equals("")) {
							err_txt.add("Delivery Number Does Not Exist in SAP.");
						}
						if (doc_res.getBLNUM().equals("")) {
							err_txt.add("Billing Number Does Not Exist in SAP.");
						}
					}

				}

				txt.setErrorText(err_txt);
				txt.setTotalError(err_txt.size());
				txt.setTotalSuccess(err_txt.size() == 0 ? 1 : 0);

				return_docflow.add(txt);
			}

			// 5. Update Step 35
			if (docflow_err == 0) {
				if (return_docflow.size() == request.size()) {
					int flag_bill = orderService.updateStepFlow(35, orhead.getOrderNo(), empId);
					stepService.insertLogStepData(orhead.getOrderId(), orhead.getOrderNo(), 35, empId);
					orderService.updateStockQty(orhead.getOrderNo());
				}
			}

			return return_docflow;

		} catch (Exception e) {
			throw new CustomException("Cannot Get Doc Flow : " + e.getMessage());
		}
	}
}
