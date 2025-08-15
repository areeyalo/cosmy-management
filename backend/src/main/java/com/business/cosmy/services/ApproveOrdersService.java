package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.DiscountRateOrder;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.dto.StockItem;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.SalesItemDTO;
import com.business.cosmy.entity.OrderHead;
import com.business.cosmy.entity.SapSalesOrderH;
import com.business.cosmy.repositories.OrderHeadRepository;
import com.business.cosmy.repositories.SapSalesOrderHRepository;
import com.business.cosmy.repositories.jdbc.ApproveOrdersRepositoryJdbc;
import com.business.cosmy.repositories.jdbc.OrderRepositoryJdbc;

import com.business.cosmy.utils.DatabaseLogger;

@Service

public class ApproveOrdersService {

	@Autowired
	SapSalesOrderHRepository sapSaleOrderHRepository;

	@Autowired
	ApproveOrdersRepositoryJdbc approveOrdersRepositoryJdbc;

	@Autowired
	OrderRepositoryJdbc orderRepositoryJdbc;

	@Autowired
	SalesOrderService salesOrderService;

	@Autowired
	OrderHeadRepository orderHeadRepository;

	@Autowired
	StepService stepService;

	@Autowired
	DatabaseLogger databaseLogger;

	public List<SapSalesOrderH> findSaleOrder(String orderNo) {
		List<SapSalesOrderH> response = new ArrayList<>();

		List<SapSalesOrderH> dataRef = sapSaleOrderHRepository.findRefIdByOrderNo(orderNo);
		for (SapSalesOrderH ref : dataRef) {
			SapSalesOrderH saleData = sapSaleOrderHRepository.findSaleDataByRefId(ref.getRefId());
			response.add(saleData);
		}
		return response;
	}

	public OrderProfile OrderDetailCalDiscountRate(String orderNo) {
		OrderProfile response = new OrderProfile();
		OrderProfile opData = orderRepositoryJdbc.findOrderProfileByOrderNo(orderNo);

		response.setOrderNo(orderNo);
		response.setCustomerId(opData.getCustomerId());
		response.setCustName(opData.getCustName());
		response.setCustSurname(opData.getCustSurname());
		response.setOrderDate(opData.getOrderDate());
		response.setShipAddress(opData.getShipAddress());
		response.setShipDistrict(opData.getShipDistrict());
		response.setShipProvince(opData.getShipProvince());
		response.setShipPostcode(opData.getShipPostcode());
		response.setShipPhone(opData.getShipPhone());
		response.setStepId(opData.getStepId());
		response.setStepId_group(opData.getStepId_group());

		List<DiscountRateOrder> rate = orderRepositoryJdbc.findByOrderNo(orderNo);
		List<DiscountRateOrder> rateList = new ArrayList<>();
		for (DiscountRateOrder rateRes : rate) {

			List<String> listRefId = orderRepositoryJdbc.findRefIdByOrderNoAndDiscountRate(
					orderNo,
					rateRes.getDiscountRate());

			for (String refId : listRefId) {

				DiscountRateOrder discountRate = new DiscountRateOrder();
				discountRate.setDiscountRate(rateRes.getDiscountRate());
				discountRate.setRefId(refId);

				if (opData.getStepId() >= 30 && opData.getStepId() != 99) {
					SapSalesOrderH saleOrderH = new SapSalesOrderH();
					saleOrderH = salesOrderService.findSalesDataByRefIdAndDiscountRate(
							refId,
							rateRes.getDiscountRate());

					discountRate.setRefId(saleOrderH.getRefId());
					discountRate.setSalesNo(saleOrderH.getSalesOrderNo());
					discountRate.setDeliveryNo(saleOrderH.getDeliveryNo());
					discountRate.setBillingNo(saleOrderH.getBillingNo());
				}

				List<Product> productList = new ArrayList<>();
				List<Product> pdData = orderRepositoryJdbc.findCalProductByRefIdAndCheckQty(orderNo);
				for (Product prod : pdData) {
					Product product = new Product();
					product.setProductId(prod.getProductId());
					product.setProductName(prod.getProductName());
					product.setProductTypeId(prod.getProductTypeId());
					product.setProductTypeName(prod.getProductTypeName());

					List<ProductDetail> productDetailList = new ArrayList<>();
					List<ProductDetail> pdDetailData = orderRepositoryJdbc
							.findProductDetailByOrderNoAndDiscountRateAndProductId(orderNo, rateRes.getDiscountRate(),
									prod.getProductId());
					for (ProductDetail pdDetail : pdDetailData) {
						ProductDetail productDetail = new ProductDetail();
						productDetail.setColor(pdDetail.getColor());

						if (pdDetail.getFilePath() != null && !pdDetail.getFilePath().isEmpty()) {
							productDetail.setFilePath(pdDetail.getFilePath());
						} else {
							productDetail.setFilePath("");
						}

						List<SalesItemDTO> itemList = new ArrayList<>();
						List<SalesItemDTO> itemData = approveOrdersRepositoryJdbc
								.findSalesItemByOrderNoAndDiscountRateAndProductIdAndColor(orderNo,
										rateRes.getDiscountRate(), prod.getProductId(), pdDetail.getColor());
						if (itemData != null) {
							for (SalesItemDTO items : itemData) {
								SalesItemDTO item = new SalesItemDTO();
								item.setRefId(items.getRefId());
								item.setItemNumber(items.getItemNumber());
								item.setCup(items.getCup());
								item.setSize(items.getSize());
								item.setCupSap(items.getCupSap());
								item.setSizeSap(items.getSizeSap());
								item.setReqQty(items.getReqQty());
								item.setSubTotal(items.getSubTotal());
								item.setNetValue(items.getNetValue());
								item.setTaxAmount(items.getTaxAmount());
								List<StockItem> stockList = new ArrayList<>();
								List<StockItem> stockData = orderRepositoryJdbc
										.findStockItemByProductNameAndCupAndSizeAndColor(prod.getProductName(),
												items.getCupSap(), items.getSizeSap(), pdDetail.getColor());

								if (stockData != null && !stockData.isEmpty()) {
									for (StockItem stDetail : stockData) {
										StockItem stock = new StockItem();
										stock.setLot(stDetail.getLot());
										stock.setStockQtyBgk5(stDetail.getStockQtyBgk5());
										stock.setStockQtyG(stDetail.getStockQtyG());
										stockList.add(stock);
									}
								} else {
									StockItem defaultStock = new StockItem();
									defaultStock.setLot("Lot 1");
									defaultStock.setStockQtyBgk5(0);
									defaultStock.setStockQtyG(0);
									stockList.add(defaultStock);
								}

								item.setStockItem(stockList);
								itemList.add(item);
							}
						}
						productDetail.setItemSales(itemList);
						productDetailList.add(productDetail);
					}
					product.setProductDetails(productDetailList);
					productList.add(product);
				}
				discountRate.setProducts(productList);
				rateList.add(discountRate);
			}
		}
		response.setDiscountData(rateList);

		List<Product> productList = new ArrayList<>();
		List<Product> pdData = orderRepositoryJdbc.findProductOrderDetailByOrderNo(orderNo);
		for (Product prod : pdData) {
			Product product = new Product();
			product.setProductId(prod.getProductId());
			product.setProductName(prod.getProductName());
			product.setProductTypeId(prod.getProductTypeId());
			product.setProductTypeName(prod.getProductTypeName());

			List<ProductDetail> productDetailList = new ArrayList<>();
			List<ProductDetail> pdDetailData = orderRepositoryJdbc
					.findProductDetailByOrderNoAndDiscountRateAndProductId(orderNo, null, prod.getProductId());
			for (ProductDetail pdDetail : pdDetailData) {
				ProductDetail productDetail = new ProductDetail();
				productDetail.setColor(pdDetail.getColor());

				if (pdDetail.getFilePath() != null && !pdDetail.getFilePath().isEmpty()) {
					productDetail.setFilePath(pdDetail.getFilePath());
				} else {
					productDetail.setFilePath("");
				}
				productDetail.setCheckStock(pdDetail.getCheckStock());
				List<CartItemDiscountRate> itemList = new ArrayList<>();
				List<CartItemDiscountRate> itemData = orderRepositoryJdbc
						.findCartItemNoCalByOrderNoAndProductIdAndColorAndCheckStock(orderNo, prod.getProductId(),
								pdDetail.getColor(),pdDetail.getCheckStock());
				if (itemData != null) {
					for (CartItemDiscountRate imDetail : itemData) {
						CartItemDiscountRate item = new CartItemDiscountRate();
						item.setSeqNo(imDetail.getSeqNo());
						item.setCup(imDetail.getCup());
						item.setSize(imDetail.getSize());
						item.setCupSap(imDetail.getCupSap());
						item.setSizeSap(imDetail.getSizeSap());
						item.setQty(imDetail.getQty());
						item.setPriceExcVat(imDetail.getPriceExcVat());
						item.setPriceIncVat(imDetail.getPriceIncVat());
						item.setPriceSap(imDetail.getPriceSap());
						item.setTotalSap(imDetail.getTotalSap());
						item.setCheckStock(imDetail.getCheckStock());
						itemList.add(item);
					}
				}
				productDetail.setItemRate(itemList);
				productDetailList.add(productDetail);
			}
			product.setProductDetails(productDetailList);
			productList.add(product);
		}
		response.setProducts(productList);
		return response;
	}

	public ResponseDTO updateApproveOrder(String orderNo, String userId) {
	    ResponseDTO response = new ResponseDTO();
	    try {
	        OrderHead orderHead = orderHeadRepository.findByOrderNo(orderNo);

	        if (orderHead == null) {
	            response.setMessage("Order not found!");
	            response.setTotalFail(1);
	            return response;
	        }

	        int stepId = orderHead.getStepId();
	        if (stepId != 35 && stepId != 39) {
	            response.setMessage("Step is not Create Billing!");
	            response.setTotalFail(1);
	            return response;
	        }

	        int updateStep = orderHeadRepository.updateStepApproveByOrderNo(orderNo, userId);
	        if (updateStep > 0) {
	            orderHead.setStepId(50);
	            orderHead.setAppvDate(new Date());
	            orderHead.setAppvUserID(userId);

	            OrderHead updatedOrderHead = orderHeadRepository.save(orderHead);
	            if (updatedOrderHead == null) {
	                response.setMessage("Update Step Approve Fail!");
	                response.setTotalFail(1);
	                return response;
	            }

	            stepService.updateStep(updatedOrderHead, orderNo, userId);

	            response.setMessage("Approve Order Success!");
	            response.setTotalSuccess(1);
	            response.setStepId(updatedOrderHead.getStepId());

	        } else {
	            response.setTotalFail(1);
	            response.setMessage("Update Step Approve Fail! : " + orderNo);
	        }

	    } catch (DataAccessException e) {
	        response.setTotalFail(1);
	        response.setMessage("Database access error: " + e.getMessage());
	        databaseLogger.log("Approve Order", "/order/approve", orderNo, 500, e.getMessage(), userId);
	    } catch (Exception e) {
	        response.setTotalFail(1);
	        response.setMessage("An error occurred: " + e.getMessage());
	        databaseLogger.log("Approve Order", "/order/approve", orderNo, 500, e.getMessage(), userId);
	    }

	    databaseLogger.log("Approve Order", "/order/approve", orderNo, 200, response, userId);
	    return response;
	}

}
