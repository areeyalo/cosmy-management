package com.business.cosmy.controller;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.delibill.DeliBillResponseDTO;
import com.business.cosmy.dto.delibill.ORDER_SHORTAGE_OUT;
import com.business.cosmy.dto.delibill.return_bill;
import com.business.cosmy.dto.delibill.return_deli;
import com.business.cosmy.dto.delibill.DeliBillRequestDTO;
import com.business.cosmy.dto.salesOrder.SalesDocFlowRequestDTO;
import com.business.cosmy.dto.salesOrder.SalesDocFlowResponseDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderRequest.SalesOrderRequestDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.OrderHeadDupDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.OrderHeadOutDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.OrderItemOutDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.ReturnErrorDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.ReturnMessageDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.SalesOrderResponseDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.SalesResponseText;
import com.business.cosmy.entity.OrderHead;
import com.business.cosmy.entity.SapSalesOrderD;
import com.business.cosmy.entity.SapSalesOrderH;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.DeliveryBillingService;
import com.business.cosmy.services.OrderService;
import com.business.cosmy.services.SalesOrderService;
import com.business.cosmy.services.SapDocFlowService;
import com.business.cosmy.services.StepService;

import jakarta.transaction.Transactional;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/salesorder")
public class SalesOrderController {

	@Autowired
	private SalesOrderService salesOrderService;

	@Autowired
	DeliveryBillingService deliveryBillingService;

	@Autowired
	private OrderService orderService;

	@Autowired
	private StepService stepService;

	@Autowired
	private SapDocFlowService sapDocFlowService;

	@PostMapping("/create/testRun")
	public List<SalesResponseText> testRunCreateSalesOrder(@RequestBody OrderHead orhead,
			@RequestParam String empId) throws Exception {
		try {

			orhead = orderService.findOrderHeadByOrderNo(orhead.getOrderNo());

			List<SalesOrderRequestDTO> request = new ArrayList<SalesOrderRequestDTO>();
			request = orderService.findOrderDataForCreateSales(orhead.getOrderNo(), empId);

			List<SalesResponseText> return_sales = new ArrayList<SalesResponseText>();

			List<SalesOrderResponseDTO> return_sales_raw = new ArrayList<SalesOrderResponseDTO>();

			int cnt_err = 0;

			for (SalesOrderRequestDTO ord : request) {

				SalesOrderResponseDTO res = salesOrderService.testRunCreateSalesOrder(ord);
				res.setORDER_NO(ord.getOrd_no());
				res.setDISC_RATE(ord.getDiscperc());
				return_sales_raw.add(res);

				int cnt_head_dup = res.getORDER_HEAD_DUP().size();
				int cnt_head_err = res.getORDER_HEAD_ERR_OUT().size();
				int cnt_itm_err = res.getORDER_ITEM_ERR_OUT().size();
				int cnt_rtn_err = res.getRETURN_ERROR().size();
				int cnt_rtn_her = res.getRETURN_HEAD_ERR().size();

				if (cnt_head_dup > 0 || cnt_head_err > 0 || cnt_itm_err > 0 || cnt_rtn_err > 0 || cnt_rtn_her > 0) {
					cnt_err++;
				}
			}

			if (cnt_err > 0) {
				for (SalesOrderResponseDTO res : return_sales_raw) {
					SalesResponseText txt = new SalesResponseText();

					List<String> err_txt = new ArrayList<String>();

					String sales_no = "";
					// check ORDER_HEAD_DUP
					if (res.getORDER_HEAD_DUP().size() > 0) {
						for (OrderHeadDupDTO rt_err : res.getORDER_HEAD_DUP()) {
							String desc_err = "This order has been created sales number. (SO : " + rt_err.getVbeln() + ")";
							sales_no = rt_err.getVbeln();
							err_txt.add(desc_err);
						}

						// check table sap_sales_data is exist?
						int sales_exist = salesOrderService.checkSalesDataExist(orhead.getOrderNo(), res.getORDER_NO(),
								sales_no);
						if (sales_exist == 0) {

							// 1. get sales docflow
							SalesDocFlowRequestDTO sales_rq = new SalesDocFlowRequestDTO();
							sales_rq.setOrd_no(res.getORDER_NO());
							sales_rq.setSo_no(sales_no);

							List<SalesDocFlowRequestDTO> list_rq = new ArrayList<>();
							list_rq.add(sales_rq);

							List<SalesDocFlowResponseDTO> list_res = sapDocFlowService.getSalesDocFlow(list_rq);

							for (SalesDocFlowResponseDTO doc_res : list_res) {

								String refId = "";
								int saleId = 0;
								// 1. insert sales head
								if (doc_res.getORDER_HEAD_OUT().size() > 0) {
									for (OrderHeadOutDTO h_out : doc_res.getORDER_HEAD_OUT()) {
										txt.setSO(h_out.getVbeln());
										refId = h_out.getRefId();

										SapSalesOrderH saleh = insertSalesHead(res.getDISC_RATE(), h_out, empId);
										saleId = saleh.getSalesId();
										txt.setActualQty(saleh.getTotQty());
										txt.setReqQty(saleh.getTotQty());
										txt.setAmount(saleh.getTotAmount());
									}
								}

								// 2. insert sales detail
								if (doc_res.getORDER_ITEM_OUT().size() > 0) {
									for (OrderItemOutDTO d_out : doc_res.getORDER_ITEM_OUT()) {
										d_out.setOrder_no(doc_res.getORDER_HEAD_OUT().get(0).getWordno());
										insertSalesDetail(saleId, d_out, refId, empId);
									}
								}

								// 3. update step 30 (create sales order)
								orderService.updateStepFlow(30, refId, empId);
								stepService.insertLogStepData(orhead.getOrderId(), orhead.getOrderNo(), 30, empId);
							}
						}

					}
					// check ORDER_HEAD_ERR_OUT
					if (res.getORDER_HEAD_ERR_OUT().size() > 0) {

					}

					// check ORDER_ITEM_ERR_OUT
					if (res.getORDER_ITEM_ERR_OUT().size() > 0) {

					}

					// check RETURN_ERROR
					if (res.getRETURN_ERROR().size() > 0) {
						for (ReturnErrorDTO rt_err : res.getRETURN_ERROR()) {
							if (rt_err.getShortage() > 0) {
								String desc_err = rt_err.getMatnr() + " in " + rt_err.getLgort() + " "
										+ rt_err.getRemark()
										+ " Require " + (int) rt_err.getShortage();
								err_txt.add(desc_err);
							} else if (!rt_err.getMatnr().equals("")) {
								String desc_err = rt_err.getMatnr() + " - " + rt_err.getRemark();
								err_txt.add(desc_err);
							} else {
								String desc_err = rt_err.getRemark();
								err_txt.add(desc_err);
							}
						}
					}

					// check RETURN_HEAD_ERR
					if (res.getRETURN_HEAD_ERR().size() > 0) {

					}

					txt.setTotalError(err_txt.size());
					txt.setErrorText(err_txt);
					if (err_txt.size() > 0) {
						txt.setOrderNo(res.getORDER_NO());
						return_sales.add(txt);
					}
				}

			} else {
				for (SalesOrderResponseDTO res : return_sales_raw) {

					SalesResponseText txt = new SalesResponseText();

					txt.setOrderNo(res.getORDER_NO());
					Double dics_rate = Double.valueOf(res.getDISC_RATE());
					txt.setDiscountRate(dics_rate.intValue());
					txt.setTotalError(0);
					txt.setTotalSuccess(return_sales_raw.size());
					return_sales.add(txt);
				}
			}

			return return_sales;
		} catch (Exception e) {
			throw new CustomException("Cannot Create Sales[Test] : " + e.getMessage());
		}
	}

	@PostMapping("/create/actualRun")
	public List<SalesResponseText> actualRunCreateSalesOrder(@RequestBody OrderHead orhead,
			@RequestParam String empId) throws Exception {
		try {

			orhead = orderService.findOrderHeadByOrderNo(orhead.getOrderNo());

			List<SalesOrderRequestDTO> request = new ArrayList<SalesOrderRequestDTO>();
			request = orderService.findOrderDataForCreateSales(orhead.getOrderNo(), empId);

			List<SalesResponseText> return_sales = new ArrayList<SalesResponseText>();

			List<SalesOrderResponseDTO> return_sales_raw = new ArrayList<SalesOrderResponseDTO>();

			int cnt_err = 0;
			int create_delibill_err = 0;

			for (SalesOrderRequestDTO ord : request) {

				SalesOrderResponseDTO res = salesOrderService.actualRunCreateSalesOrder(ord);
				res.setORDER_NO(ord.getOrd_no());
				res.setDISC_RATE(ord.getDiscperc());
				return_sales_raw.add(res);

				int cnt_head_dup = res.getORDER_HEAD_DUP().size();
				int cnt_head_err = res.getORDER_HEAD_ERR_OUT().size();
				int cnt_itm_err = res.getORDER_ITEM_ERR_OUT().size();
				int cnt_rtn_err = res.getRETURN_ERROR().size();
				int cnt_rtn_her = res.getRETURN_HEAD_ERR().size();

				if (cnt_head_dup > 0 || cnt_head_err > 0 || cnt_itm_err > 0 || cnt_rtn_err > 0 || cnt_rtn_her > 0) {
					cnt_err++;
				}
			}

			if (cnt_err > 0) {
				for (SalesOrderResponseDTO res : return_sales_raw) {
					SalesResponseText txt = new SalesResponseText();

					List<String> err_txt = new ArrayList<String>();

					// check ORDER_HEAD_DUP
					if (res.getORDER_HEAD_DUP().size() > 0) {
						for (OrderHeadDupDTO rt_err : res.getORDER_HEAD_DUP()) {
							String desc_err = "This order has been created sales number. (SO : " + rt_err.getVbeln() + ")";
							err_txt.add(desc_err);
						}

						String sales_no = "";
						// check table sap_sales_data is exist?
						int sales_exist = salesOrderService.checkSalesDataExist(orhead.getOrderNo(), res.getORDER_NO(),
								sales_no);
						if (sales_exist == 0) {

							// 1. get sales docflow
							SalesDocFlowRequestDTO sales_rq = new SalesDocFlowRequestDTO();
							sales_rq.setOrd_no(res.getORDER_NO());
							sales_rq.setSo_no(sales_no);

							List<SalesDocFlowRequestDTO> list_rq = new ArrayList<>();
							list_rq.add(sales_rq);

							List<SalesDocFlowResponseDTO> list_res = sapDocFlowService.getSalesDocFlow(list_rq);

							for (SalesDocFlowResponseDTO doc_res : list_res) {

								String refId = "";
								int saleId = 0;
								// 1. insert sales head
								if (doc_res.getORDER_HEAD_OUT().size() > 0) {
									for (OrderHeadOutDTO h_out : doc_res.getORDER_HEAD_OUT()) {
										txt.setSO(h_out.getVbeln());
										refId = h_out.getRefId();

										SapSalesOrderH saleh = insertSalesHead(res.getDISC_RATE(), h_out, empId);
										saleId = saleh.getSalesId();
										txt.setActualQty(saleh.getTotQty());
										txt.setReqQty(saleh.getTotQty());
										txt.setAmount(saleh.getTotAmount());
									}
								}

								// 2. insert sales detail
								if (doc_res.getORDER_ITEM_OUT().size() > 0) {
									for (OrderItemOutDTO d_out : doc_res.getORDER_ITEM_OUT()) {
										d_out.setOrder_no(doc_res.getORDER_HEAD_OUT().get(0).getWordno());
										insertSalesDetail(saleId, d_out, refId, empId);
									}
								}

								// 3. update step 30 (create sales order)
								orderService.updateStepFlow(30, refId, empId);
								stepService.insertLogStepData(orhead.getOrderId(), orhead.getOrderNo(), 30, empId);
							}
						}
					}
					// check ORDER_HEAD_ERR_OUT
					if (res.getORDER_HEAD_ERR_OUT().size() > 0) {

					}

					// check ORDER_ITEM_ERR_OUT
					if (res.getORDER_ITEM_ERR_OUT().size() > 0) {

					}

					// check RETURN_ERROR
					if (res.getRETURN_ERROR().size() > 0) {
						for (ReturnErrorDTO rt_err : res.getRETURN_ERROR()) {
							if (rt_err.getShortage() > 0) {
								String desc_err = rt_err.getMatnr() + " in " + rt_err.getLgort() + " "
										+ rt_err.getRemark()
										+ " Require " + (int) rt_err.getShortage();
								err_txt.add(desc_err);
							} else if (!rt_err.getMatnr().equals("")) {
								String desc_err = rt_err.getMatnr() + " - " + rt_err.getRemark();
								err_txt.add(desc_err);
							} else {
								String desc_err = rt_err.getRemark();
								err_txt.add(desc_err);
							}
						}
					}

					// check RETURN_HEAD_ERR
					if (res.getRETURN_HEAD_ERR().size() > 0) {

					}

					txt.setTotalError(err_txt.size());
					txt.setErrorText(err_txt);
					if (err_txt.size() > 0) {
						txt.setOrderNo(res.getORDER_NO());
						return_sales.add(txt);
					}
				}

			} else {
				for (SalesOrderResponseDTO res : return_sales_raw) {

					SalesResponseText txt = new SalesResponseText();
					List<String> err_txt = new ArrayList<String>();
					String salesOrder = "";
					String refId = "";
					int saleId = 0;
					// 1. insert sales head
					if (res.getORDER_HEAD_OUT().size() > 0) {
						for (OrderHeadOutDTO h_out : res.getORDER_HEAD_OUT()) {
							txt.setSO(h_out.getVbeln());
							salesOrder = h_out.getVbeln();
							refId = h_out.getRefId();

							SapSalesOrderH saleh = insertSalesHead(res.getDISC_RATE(), h_out, empId);
							saleId = saleh.getSalesId();
							txt.setActualQty(saleh.getTotQty());
							txt.setReqQty(saleh.getTotQty());
							txt.setAmount(saleh.getTotAmount());
						}
					}

					// 2. insert sales detail
					if (res.getORDER_ITEM_OUT().size() > 0) {
						for (OrderItemOutDTO d_out : res.getORDER_ITEM_OUT()) {
							d_out.setOrder_no(res.getORDER_HEAD_OUT().get(0).getWordno());
							insertSalesDetail(saleId, d_out, refId, empId);
						}
					}

					// 3. update step 30 (create sales order)
					orderService.updateStepFlow(30, refId, empId);
					stepService.insertLogStepData(orhead.getOrderId(), orhead.getOrderNo(), 30, empId);

					// 4. create delivery & billing
					DeliBillRequestDTO deli_rq = new DeliBillRequestDTO();
					deli_rq.setOrd_no(res.getORDER_NO());
					deli_rq.setSo_no(salesOrder);

					List<DeliBillRequestDTO> list_rq = new ArrayList<>();
					list_rq.add(deli_rq);
					List<DeliBillResponseDTO> list_res = deliveryBillingService.createDeliveryBilling(list_rq);
					for (DeliBillResponseDTO deli_res : list_res) {

						if (!deli_res.getDelivery_number().equals("")) {
							txt.setDO(deli_res.getDelivery_number());
						}
						if (!deli_res.getBilling_number().equals("")) {
							txt.setBO(deli_res.getBilling_number());
						}

						if (!deli_res.getResponse_text().trim().equals("")) {
							create_delibill_err++;
							err_txt.add(deli_res.getResponse_text());
						}

						if (!deli_res.getDelivery_number().equals("") && !deli_res.getBilling_number().equals("")) {
							deliveryBillingService.updateDeliveryBilling(
									deli_rq.getOrd_no(),
									deli_rq.getSo_no(),
									deli_res.getDelivery_number(),
									deli_res.getBilling_number());
						} else {
							create_delibill_err++;

							return_deli returnDeli = deli_res.getReturn_deli();
							if (returnDeli != null) {
								List<ReturnMessageDTO> RETURN_DELI = new ArrayList<>();
								RETURN_DELI = returnDeli.getRETURN_DELI();
								for (ReturnMessageDTO dl_err : RETURN_DELI) {
									if (dl_err != null) {
										err_txt.add(dl_err.getMessage());
									}
								}

								List<ORDER_SHORTAGE_OUT> RETURN_SHORTAGE = new ArrayList<>();
								RETURN_SHORTAGE = returnDeli.getORDER_SHORTAGE_OUT();
								for (ORDER_SHORTAGE_OUT short_err : RETURN_SHORTAGE) {
									if (short_err != null) {
										String desc_err = short_err.getMaterial() + " in " + short_err.getStorage()
												+ ", Unrestricted use stock " + short_err.getUnrestrictedStock();
										err_txt.add(desc_err);
									}
								}

							}

							List<ReturnMessageDTO> RETURN_BILL = new ArrayList<>();
							return_bill returnBill = deli_res.getReturn_bill();
							if (returnBill != null) {
								RETURN_BILL = returnBill.getRETURN_BILL();
								for (ReturnMessageDTO bl_err : RETURN_BILL) {
									if (bl_err != null) {
										err_txt.add(bl_err.getMessage());
									}
								}
							}
						}
					}

					txt.setErrorText(err_txt);
					txt.setTotalError(err_txt.size());
					txt.setTotalSuccess(err_txt.size() == 0 ? 1 : 0);
					txt.setOrderNo(res.getORDER_NO());
					Double dics_rate = Double.valueOf(res.getDISC_RATE());
					txt.setDiscountRate(dics_rate.intValue());
					return_sales.add(txt);
				}
			}

			// 5. Update Step 35
			if (create_delibill_err == 0) {
				if (return_sales.size() == request.size()) {
					orderService.updateStepFlow(35, orhead.getOrderNo(), empId);
					stepService.insertLogStepData(orhead.getOrderId(), orhead.getOrderNo(), 35, empId);
					orderService.updateStockQty(orhead.getOrderNo());
				}
			}

			return return_sales;

		} catch (Exception e) {
			throw new CustomException("Cannot Create Sales[Actual] : " + e.getMessage());
		}
	}

	@Transactional
	private SapSalesOrderH insertSalesHead(String discount_rate, OrderHeadOutDTO h_out, String empId)
			throws CustomException {
		try {
			SapSalesOrderH saleh = new SapSalesOrderH();

			saleh.setOrderNo(h_out.getRefId());
			saleh.setRefId(h_out.getWordno());
			Double dics_rate = Double.valueOf(discount_rate);
			saleh.setDiscountRate(dics_rate.intValue());
			saleh.setSalesOrderNo(h_out.getVbeln());
			saleh.setTotQty(((int) h_out.getTotqty()));
			saleh.setTotAmount(h_out.getTotamt());
			saleh.setCreateBy(empId);

			return salesOrderService.insertSalesHead(saleh, empId);
		} catch (Exception e) {
			throw new CustomException("Cannot insert SalesH : " + e.getMessage());
		}
	}

	@Transactional
	private void insertSalesDetail(int saleId, OrderItemOutDTO d_out, String refId, String empId)
			throws CustomException {
		try {
			SapSalesOrderD saled = new SapSalesOrderD();

			saled.setSalesId(saleId);
			saled.setOrderNo(refId);
			saled.setRefId(d_out.getOrder_no());
			saled.setOperation(d_out.getOperation());
			saled.setSalesNumber(d_out.getSales_number());
			saled.setItemNumber(d_out.getItem_number());
			saled.setMaterial(d_out.getMaterial());
			saled.setMatEntrd(d_out.getMat_entrd());
			saled.setMatlGroup(d_out.getMatl_group());
			saled.setShortText(d_out.getShort_text());
			saled.setItemCateg(d_out.getItem_categ());
			saled.setBaseUom(d_out.getBase_uom());
			saled.setSalesUnit(d_out.getSales_unit());
			saled.setPlant(d_out.getPlant());
			saled.setStgeLoc(d_out.getStge_loc());
			saled.setShipPoint(d_out.getShip_point());
			saled.setProfitCtr(d_out.getProfit_ctr());
			saled.setDivision(d_out.getDivision());
			saled.setCurrency(d_out.getCurrency());
			saled.setNetValue(BigDecimal.valueOf(Double.valueOf(d_out.getNet_value())));
			saled.setNetprice(BigDecimal.valueOf(Double.valueOf(d_out.getNet_price())));
			saled.setDiscTotal(BigDecimal.valueOf(Double.valueOf(d_out.getDisc_total())));
			saled.setDiscPrice(BigDecimal.valueOf(Double.valueOf(d_out.getDisc_price())));
			saled.setCost(BigDecimal.valueOf(Double.valueOf(d_out.getCost())));
			saled.setSubTotal(BigDecimal.valueOf(Double.valueOf(d_out.getSub_total())));
			saled.setTaxAmount(BigDecimal.valueOf(Double.valueOf(d_out.getTax_amount())));
			saled.setReqQty(d_out.getReq_qty());
			saled.setCumCfQty(d_out.getCum_cf_qty());
			saled.setExchRate(d_out.getExch_rate());
			saled.setEanUpc(d_out.getEan_upc());
			saled.setCashDisc(d_out.getCash_disc());
			saled.setMatPrGrp(d_out.getMat_pr_grp());
			saled.setAcctAssgt(d_out.getAcct_assgt());
			saled.setCreatedBy(d_out.getCreated_by());
			saled.setCreatedDate(d_out.getCreated_date());
			saled.setCreatedTime(d_out.getCreated_time());

			salesOrderService.insertSalesDetail(saled, empId);

		} catch (Exception e) {
			throw new CustomException("Cannot insert SalesH : " + e.getMessage());
		}
	}
}
