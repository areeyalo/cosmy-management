package com.business.cosmy.services;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.io.File;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.util.ResourceUtils;

import com.business.cosmy.dto.CartItem;
import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.DiscountRateOrder;
import com.business.cosmy.dto.DiscountRateSummary;
import com.business.cosmy.dto.OrderDTO;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.OrderRateDTO;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.dto.StatusOrderDetailDTO;
import com.business.cosmy.dto.StockItem;
import com.business.cosmy.dto.TotalOrderWaitCreateSales;
import com.business.cosmy.dto.salesOrder.SaleOrderPrintPacking.SaleOrderPrintPackingDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderRequest.SalesOrderItemDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderRequest.SalesOrderRequestDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.OrderSAPInfo;
import com.business.cosmy.entity.OrderDetail;
import com.business.cosmy.entity.OrderHead;
import com.business.cosmy.entity.ProductCupSize;
import com.business.cosmy.entity.SapSalesOrderH;
import com.business.cosmy.entity.TotalOrderDiscounted;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.repositories.OrderDetailRepository;
import com.business.cosmy.repositories.OrderHeadRepository;
import com.business.cosmy.repositories.ProductCupSizeRepository;
import com.business.cosmy.repositories.TotalOrderDiscountedRepository;
import com.business.cosmy.repositories.jdbc.ApproveOrdersRepositoryJdbc;
import com.business.cosmy.repositories.jdbc.OrderRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.transaction.Transactional;
import net.sf.jasperreports.engine.JRException;
import net.sf.jasperreports.engine.JasperCompileManager;
import net.sf.jasperreports.engine.JasperFillManager;
import net.sf.jasperreports.engine.JasperPrint;
import net.sf.jasperreports.engine.JasperReport;
import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;
import net.sf.jasperreports.engine.export.JRPdfExporter;
import net.sf.jasperreports.export.SimpleExporterInput;
import net.sf.jasperreports.export.SimpleOutputStreamExporterOutput;

@Service
public class OrderService {

	@Autowired
	private OrderRepositoryJdbc orderRepositoryJdbc;

	@Autowired
	private TotalOrderDiscountedRepository totalOrderDiscountedRepository;

	@Autowired
	private OrderHeadRepository orderHeadRepository;

	@Autowired
	private OrderDetailRepository orderDetailRepository;

	@Autowired
	private ProductCupSizeRepository productCupSizeRepository;

	@Autowired
	private ApproveOrdersRepositoryJdbc approveOrdersRepositoryJdbc;

	@Autowired
	private DatabaseLogger databaseLogger;

	@Autowired
	private StepService stepService;

	@Autowired
	private SalesOrderService salesOrderService;

	@Autowired
	private TwcUserService twcUserService;

	@PersistenceContext
	private EntityManager entityManager;

	public Page<OrderDTO> findAll(Integer stepId, Integer pageNo, Integer pageSize, String sortBy) {
		Sort sort = Sort.by(Sort.Direction.ASC, "orderNo");
		Pageable paging = PageRequest.of(pageNo, pageSize, sort);
		return orderRepositoryJdbc.findAll(stepId, paging);
	}

	public Page<OrderDTO> findAllCheckStock(List<String> busName, Integer stepId, Integer pageNo, Integer pageSize,
			String sortBy) {
		Sort sort = Sort.by(Sort.Direction.ASC, "orderNo");
		Pageable paging = PageRequest.of(pageNo, pageSize, sort);
		return orderRepositoryJdbc.findAllCheckStock(busName, stepId, paging);
	}

	// public OrderProfile findByOrderNo(String orderNo) {
	// return orderRepositoryJdbc.findByOrderNo(orderNo);
	// }
	// Role Business
	public OrderProfile findByOrderNoAndBusName(String orderNo, List<String> busName, int flagExcludeCheckQty) {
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

		List<Product> productList = new ArrayList<>();
		List<Product> pdData = orderRepositoryJdbc.findProductByOrderNoAndBusName(orderNo, busName);
		for (Product prod : pdData) {
			Product product = new Product();
			product.setProductId(prod.getProductId());
			product.setProductName(prod.getProductName());
			product.setProductTypeId(prod.getProductTypeId());
			product.setProductTypeName(prod.getProductTypeName());
			// product.setCheckStockBy(prod.getCheckStockBy());
			// product.setCheckStockOn(prod.getCheckStockOn());

			List<ProductDetail> productDetailList = new ArrayList<>();

			List<ProductDetail> pdDetailData = new ArrayList<>();
			if (flagExcludeCheckQty == 1) {
				pdDetailData = orderRepositoryJdbc.findProductDetailNotConfirmQtyByOrderNoAndProductId(orderNo,
						prod.getProductId());
			} else {
				pdDetailData = orderRepositoryJdbc.findProductDetailByOrderNoAndProductId(orderNo, prod.getProductId());
			}

			for (ProductDetail pdDetail : pdDetailData) {
				ProductDetail productDetail = new ProductDetail();
				productDetail.setColor(pdDetail.getColor());
				productDetail.setCheckStockBy(pdDetail.getCheckStockBy());
				productDetail.setCheckStockOn(pdDetail.getCheckStockOn());

				if (pdDetail.getFilePath() != null && !pdDetail.getFilePath().isEmpty()) {
					productDetail.setFilePath(pdDetail.getFilePath());
				} else {
					productDetail.setFilePath("");
				}

				List<CartItem> itemList = new ArrayList<>();
				List<CartItem> itemData = orderRepositoryJdbc.findCartItemByOrderNoAndProductIdAndColor(orderNo,
						prod.getProductId(), pdDetail.getColor());
				if (itemData != null) {
					for (CartItem imDetail : itemData) {
						CartItem item = new CartItem();
						item.setDOrderId(imDetail.getDOrderId());
						item.setSeqNo(imDetail.getSeqNo());
						item.setCup(imDetail.getCup());
						item.setSize(imDetail.getSize());
						item.setCupSap(imDetail.getCupSap());
						item.setSizeSap(imDetail.getSizeSap());
						item.setReqQty(imDetail.getReqQty());
						item.setPrice(imDetail.getPrice());
						item.setStockQtyBgk5(imDetail.getStockQtyBgk5() != null ? imDetail.getStockQtyBgk5() : 0);
						item.setOrderReserved(imDetail.getOrderReserved());
						item.setStockQtyG(imDetail.getStockQtyG() != null ? imDetail.getStockQtyG() : 0);
						item.setOverReqQty(imDetail.getOverReqQty());
						item.setActualQty(imDetail.getActualQty());
						// item.setCheckStockBy(imDetail.getCheckStockBy());
						// item.setCheckStockOn(imDetail.getCheckStockOn());
						List<StockItem> stockList = new ArrayList<>();
						List<StockItem> stockData = orderRepositoryJdbc.findStockItemByProductNameAndCupAndSizeAndColor(
								prod.getProductName(), imDetail.getCupSap(), imDetail.getSizeSap(),
								pdDetail.getColor());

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

				productDetail.setItems(itemList);
				productDetailList.add(productDetail);
			}
			product.setProductDetails(productDetailList);
			productList.add(product);
		}
		response.setProducts(productList);
		return response;
	}

	// Role Administrator
	public OrderProfile findByOrderNo(String orderNo) {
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

		List<Product> productList = new ArrayList<>();
		List<Product> pdData = orderRepositoryJdbc.findProductByOrderNo(orderNo);
		for (Product prod : pdData) {
			Product product = new Product();
			product.setProductId(prod.getProductId());
			product.setProductName(prod.getProductName());
			product.setProductTypeId(prod.getProductTypeId());
			product.setProductTypeName(prod.getProductTypeName());
			// product.setCheckStockBy(prod.getCheckStockBy());
			// product.setCheckStockOn(prod.getCheckStockOn());

			List<ProductDetail> productDetailList = new ArrayList<>();
			List<ProductDetail> pdDetailData = orderRepositoryJdbc.findProductDetailByOrderNoAndProductId(orderNo,
					prod.getProductId());
			for (ProductDetail pdDetail : pdDetailData) {
				ProductDetail productDetail = new ProductDetail();
				productDetail.setColor(pdDetail.getColor());
				// productDetail.setCheckStockBy(pdDetail.getCheckStockBy());
				// productDetail.setCheckStockOn(pdDetail.getCheckStockOn());

				if (pdDetail.getFilePath() != null && !pdDetail.getFilePath().isEmpty()) {
					productDetail.setFilePath(pdDetail.getFilePath());
				} else {
					productDetail.setFilePath("");
				}

				List<CartItem> itemList = new ArrayList<>();
				List<CartItem> itemData = orderRepositoryJdbc.findCartItemByOrderNoAndProductIdAndColor(orderNo,
						prod.getProductId(), pdDetail.getColor());
				if (itemData != null) {
					for (CartItem imDetail : itemData) {
						CartItem item = new CartItem();
						item.setSeqNo(imDetail.getSeqNo());
						item.setCup(imDetail.getCup());
						item.setSize(imDetail.getSize());
						item.setCupSap(imDetail.getCupSap());
						item.setSizeSap(imDetail.getSizeSap());
						item.setReqQty(imDetail.getReqQty());
						item.setPrice(imDetail.getPrice());
						item.setStockQtyBgk5(imDetail.getStockQtyBgk5() != null ? imDetail.getStockQtyBgk5() : 0);
						item.setOrderReserved(imDetail.getOrderReserved());
						item.setStockQtyG(imDetail.getStockQtyG() != null ? imDetail.getStockQtyG() : 0);
						item.setOverReqQty(imDetail.getOverReqQty());
						item.setActualQty(imDetail.getActualQty());
						item.setCheckStockBy(imDetail.getCheckStockBy());
						item.setCheckStockOn(imDetail.getCheckStockOn());
						List<StockItem> stockList = new ArrayList<>();
						List<StockItem> stockData = orderRepositoryJdbc.findStockItemByProductNameAndCupAndSizeAndColor(
								prod.getProductName(), imDetail.getCupSap(), imDetail.getSizeSap(),
								pdDetail.getColor());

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

				productDetail.setItems(itemList);
				productDetailList.add(productDetail);
			}
			product.setProductDetails(productDetailList);
			productList.add(product);
		}
		response.setProducts(productList);
		return response;
	}

	public OrderProfile OrderDetailDiscountRate(String orderNo) {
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
								pdDetail.getColor(), pdDetail.getCheckStock());
				if (itemData != null) {
					for (CartItemDiscountRate imDetail : itemData) {
						CartItemDiscountRate item = new CartItemDiscountRate();
						item.setSeqNo(imDetail.getSeqNo());
						item.setCup(imDetail.getCup());
						item.setSize(imDetail.getSize());
						item.setCupSap(imDetail.getCupSap());
						item.setSizeSap(imDetail.getSizeSap());
						item.setQty(imDetail.getQty());
						item.setPriceIncVat(imDetail.getPriceIncVat());
						item.setPriceExcVat(imDetail.getPriceExcVat());
						item.setPriceSap(imDetail.getPriceSap());
						item.setTotalSap(imDetail.getTotalSap());
						item.setCheckStock(imDetail.getCheckStock());

						List<StockItem> stockList = new ArrayList<>();
						List<StockItem> stockData = orderRepositoryJdbc.findStockItemByProductNameAndCupAndSizeAndColor(
								prod.getProductName(), imDetail.getCupSap(), imDetail.getSizeSap(),
								pdDetail.getColor());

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
				productDetail.setItemRate(itemList);
				productDetailList.add(productDetail);
			}
			product.setProductDetails(productDetailList);
			productList.add(product);
		}
		response.setProducts(productList);
		return response;
	}

	public OrderProfile OrderDetailCalTempDiscountRate(String orderNo) {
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

		List<DiscountRateOrder> rate = orderRepositoryJdbc.findTempByOrderNo(orderNo);
		List<DiscountRateOrder> rateList = new ArrayList<>();
		List<DiscountRateSummary> rateSum = new ArrayList<>();

		for (DiscountRateOrder rateRes : rate) {

			DiscountRateSummary sum = new DiscountRateSummary();
			sum.setDiscountRate(rateRes.getDiscountRate().intValue());
			Double totalDiscPerRate = 0.0;

			List<String> listRefId = orderRepositoryJdbc.findRefIdTempByOrderNoAndDiscountRate(orderNo,
					rateRes.getDiscountRate());

			for (String refId : listRefId) {

				DiscountRateOrder discountRate = new DiscountRateOrder();
				discountRate.setDiscountRate(rateRes.getDiscountRate());

				discountRate.setRefId(refId);

				if (opData.getStepId() >= 30 && opData.getStepId() != 99) {
					SapSalesOrderH saleOrderH = new SapSalesOrderH();
					saleOrderH = salesOrderService.findSalesDataByRefIdAndDiscountRate(refId,
							rateRes.getDiscountRate());

					discountRate.setSalesNo(saleOrderH.getSalesOrderNo());
					discountRate.setDeliveryNo(saleOrderH.getDeliveryNo());
					discountRate.setBillingNo(saleOrderH.getBillingNo());
				}

				List<Product> productList = new ArrayList<>();
				List<Product> pdData = orderRepositoryJdbc.findTempCalProductByRefIdAndCheckQty(refId);
				for (Product prod : pdData) {
					Product product = new Product();
					product.setProductId(prod.getProductId());
					product.setProductName(prod.getProductName());
					product.setProductTypeId(prod.getProductTypeId());
					product.setProductTypeName(prod.getProductTypeName());

					List<ProductDetail> productDetailList = new ArrayList<>();
					List<ProductDetail> pdDetailData = orderRepositoryJdbc
							.findTempProductDetailByRefIdAndDiscountRateAndProductId(refId,
									rateRes.getDiscountRate(), prod.getProductId());
					for (ProductDetail pdDetail : pdDetailData) {
						ProductDetail productDetail = new ProductDetail();
						productDetail.setColor(pdDetail.getColor());

						if (pdDetail.getFilePath() != null && !pdDetail.getFilePath().isEmpty()) {
							productDetail.setFilePath(pdDetail.getFilePath());
						} else {
							productDetail.setFilePath("");
						}

						List<CartItemDiscountRate> itemList = new ArrayList<>();
						List<CartItemDiscountRate> itemData = orderRepositoryJdbc
								.findTempProductDetailByRefIdAndDiscountRateAndProductIdAndColor(refId,
										rateRes.getDiscountRate(), prod.getProductId(), pdDetail.getColor());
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
								item.setTotalPrice(imDetail.getTotalPrice());
								item.setTotalSap(imDetail.getTotalSap());
								item.setDiscountPrice(imDetail.getDiscountPrice());

								totalDiscPerRate += (imDetail.getPriceExcVat() * rateRes.getDiscountRate() / 100.00
										* imDetail.getQty());

								List<StockItem> stockList = new ArrayList<>();
								List<StockItem> stockData = orderRepositoryJdbc
										.findStockItemByProductNameAndCupAndSizeAndColor(prod.getProductName(),
												imDetail.getCupSap(), imDetail.getSizeSap(), pdDetail.getColor());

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
						productDetail.setItemRate(itemList);
						productDetailList.add(productDetail);
					}
					product.setProductDetails(productDetailList);
					productList.add(product);
				}
				discountRate.setProducts(productList);
				rateList.add(discountRate);

			}
			sum.setDiscPrice(totalDiscPerRate);
			rateSum.add(sum);
		}
		response.setDiscountData(rateList);
		response.setDiscountSummary(rateSum);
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
		List<DiscountRateSummary> rateSum = new ArrayList<>();

		for (DiscountRateOrder rateRes : rate) {

			DiscountRateSummary sum = new DiscountRateSummary();
			sum.setDiscountRate(rateRes.getDiscountRate().intValue());
			Double totalDiscPerRate = 0.0;

			List<String> listRefId = orderRepositoryJdbc.findRefIdByOrderNoAndDiscountRate(orderNo,
					rateRes.getDiscountRate());

			for (String refId : listRefId) {

				DiscountRateOrder discountRate = new DiscountRateOrder();
				discountRate.setDiscountRate(rateRes.getDiscountRate());

				discountRate.setRefId(refId);

				if (opData.getStepId() >= 30 && opData.getStepId() != 99) {
					SapSalesOrderH saleOrderH = new SapSalesOrderH();
					saleOrderH = salesOrderService.findSalesDataByRefIdAndDiscountRate(refId,
							rateRes.getDiscountRate());

					discountRate.setSalesNo(saleOrderH.getSalesOrderNo());
					discountRate.setDeliveryNo(saleOrderH.getDeliveryNo());
					discountRate.setBillingNo(saleOrderH.getBillingNo());
				}

				List<Product> productList = new ArrayList<>();
				List<Product> pdData = orderRepositoryJdbc.findCalProductByRefIdAndCheckQty(refId);
				for (Product prod : pdData) {
					Product product = new Product();
					product.setProductId(prod.getProductId());
					product.setProductName(prod.getProductName());
					product.setProductTypeId(prod.getProductTypeId());
					product.setProductTypeName(prod.getProductTypeName());

					List<ProductDetail> productDetailList = new ArrayList<>();
					List<ProductDetail> pdDetailData = orderRepositoryJdbc
							.findProductDetailByRefIdAndDiscountRateAndProductIdAndCheckStock(refId,
									rateRes.getDiscountRate(), prod.getProductId());
					for (ProductDetail pdDetail : pdDetailData) {
						ProductDetail productDetail = new ProductDetail();
						productDetail.setColor(pdDetail.getColor());

						if (pdDetail.getFilePath() != null && !pdDetail.getFilePath().isEmpty()) {
							productDetail.setFilePath(pdDetail.getFilePath());
						} else {
							productDetail.setFilePath("");
						}

						List<CartItemDiscountRate> itemList = new ArrayList<>();
						List<CartItemDiscountRate> itemData = orderRepositoryJdbc
								.findCartItemByRefIdAndDiscountRateAndProductIdAndColor(refId,
										rateRes.getDiscountRate(), prod.getProductId(), pdDetail.getColor());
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
								item.setTotalPrice(imDetail.getTotalPrice());
								item.setTotalSap(imDetail.getTotalSap());
								item.setDiscountPrice(imDetail.getDiscountPrice());

								totalDiscPerRate += (imDetail.getPriceExcVat() * rateRes.getDiscountRate() / 100.00
										* imDetail.getQty());

								List<StockItem> stockList = new ArrayList<>();
								List<StockItem> stockData = orderRepositoryJdbc
										.findStockItemByProductNameAndCupAndSizeAndColor(prod.getProductName(),
												imDetail.getCupSap(), imDetail.getSizeSap(), pdDetail.getColor());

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
						productDetail.setItemRate(itemList);
						productDetailList.add(productDetail);
					}
					product.setProductDetails(productDetailList);
					productList.add(product);
				}
				discountRate.setProducts(productList);
				rateList.add(discountRate);

			}
			sum.setDiscPrice(totalDiscPerRate);
			rateSum.add(sum);
		}
		response.setDiscountData(rateList);
		response.setDiscountSummary(rateSum);

		return response;
	}

	public OrderProfile SalesOrderDetailCalDiscountRate(String orderNo) {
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
		List<DiscountRateSummary> rateSum = new ArrayList<>();

		for (DiscountRateOrder rateRes : rate) {

			DiscountRateSummary sum = new DiscountRateSummary();
			sum.setDiscountRate(rateRes.getDiscountRate().intValue());
			Double totalDiscPerRate = 0.0;

			List<String> listRefId = orderRepositoryJdbc.findRefIdByOrderNoAndDiscountRate(orderNo,
					rateRes.getDiscountRate());

			for (String refId : listRefId) {

				DiscountRateOrder discountRate = new DiscountRateOrder();
				discountRate.setDiscountRate(rateRes.getDiscountRate());

				discountRate.setRefId(refId);

				if (opData.getStepId() >= 30 && opData.getStepId() != 99) {
					SapSalesOrderH saleOrderH = new SapSalesOrderH();
					saleOrderH = salesOrderService.findSalesDataByRefIdAndDiscountRate(refId,
							rateRes.getDiscountRate());

					discountRate.setSalesNo(saleOrderH.getSalesOrderNo());
					discountRate.setDeliveryNo(saleOrderH.getDeliveryNo());
					discountRate.setBillingNo(saleOrderH.getBillingNo());
				}

				List<Product> productList = new ArrayList<>();
				List<Product> pdData = orderRepositoryJdbc.findCalProductByRefIdAndCheckQty(refId);
				for (Product prod : pdData) {
					Product product = new Product();
					product.setProductId(prod.getProductId());
					product.setProductName(prod.getProductName());
					product.setProductTypeId(prod.getProductTypeId());
					product.setProductTypeName(prod.getProductTypeName());

					List<ProductDetail> productDetailList = new ArrayList<>();
					List<ProductDetail> pdDetailData = orderRepositoryJdbc
							.findProductDetailByRefIdAndDiscountRateAndProductIdAndCheckStock(refId,
									rateRes.getDiscountRate(), prod.getProductId());
					for (ProductDetail pdDetail : pdDetailData) {
						ProductDetail productDetail = new ProductDetail();
						productDetail.setColor(pdDetail.getColor());

						if (pdDetail.getFilePath() != null && !pdDetail.getFilePath().isEmpty()) {
							productDetail.setFilePath(pdDetail.getFilePath());
						} else {
							productDetail.setFilePath("");
						}

						List<CartItemDiscountRate> itemList = new ArrayList<>();
						List<CartItemDiscountRate> itemData = orderRepositoryJdbc
								.findCartItemSalesByRefIdAndDiscountRateAndProductIdAndColor(refId,
										rateRes.getDiscountRate(), prod.getProductId(), pdDetail.getColor());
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
								item.setTotalPrice(imDetail.getTotalPrice());
								item.setTotalSap(imDetail.getTotalSap());
								item.setDiscountPrice(imDetail.getDiscountPrice());

								totalDiscPerRate += ((imDetail.getTotalSap() * rateRes.getDiscountRate()) / 100.00);

								List<StockItem> stockList = new ArrayList<>();
								List<StockItem> stockData = orderRepositoryJdbc
										.findStockItemByProductNameAndCupAndSizeAndColor(prod.getProductName(),
												imDetail.getCupSap(), imDetail.getSizeSap(), pdDetail.getColor());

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
						productDetail.setItemRate(itemList);
						productDetailList.add(productDetail);
					}
					product.setProductDetails(productDetailList);
					productList.add(product);
				}
				discountRate.setProducts(productList);
				rateList.add(discountRate);
			}
			sum.setDiscPrice(totalDiscPerRate);
			rateSum.add(sum);
		}
		response.setDiscountData(rateList);
		response.setDiscountSummary(rateSum);
		return response;
	}

	public int calculateDiscountRate(String orderNo, String createdBy) {
		int response = 0;
		try {
			// Step 1: Insert Data to Temp Order D Rate
			orderRepositoryJdbc.insertToTempOrderRate(orderNo);

			// Step 2: Insert Data to Temp Total Order

			// Step 2.1 : Find ContractId by OrderNo
			int contractId = orderRepositoryJdbc.findContractId(orderNo);

			List<TotalOrderDiscounted> totOrderDisc = totalOrderDiscountedRepository.findByContractId(contractId);
			if (totOrderDisc.size() > 0) {
				orderRepositoryJdbc.insertToTempTotalOrder(contractId);
			}

			// Step 2: Run sp_process_cal_discount_rate
			response = orderRepositoryJdbc.testRunCalDiscountRate(contractId, orderNo, createdBy);
		} catch (DataAccessException e) {

			System.out.println("Database access error: " + e.getMessage());
			databaseLogger.log("Calculate Discount", "/order/Caldiscount", orderNo, 500, e.getMessage(), createdBy);
		} catch (Exception e) {

			System.out.println("An error occurred: " + e.getMessage());
			databaseLogger.log("Calculate Discount", "/order/Caldiscount", orderNo, 500, e.getMessage(), createdBy);
		}
		databaseLogger.log("Calculate Discount", "/order/Caldiscount", orderNo, 200, response, createdBy);
		return response;
	}

	public int cancelCalculateDiscountRate(String orderNo, String createdBy) {
		int response = 0;
		try {
			int contractId = orderRepositoryJdbc.findContractId(orderNo);
			orderRepositoryJdbc.deleteByOrderNoAndContractId(orderNo, contractId);
			response = orderRepositoryJdbc.deleteOrderRateByOrderNo(orderNo);

		} catch (DataAccessException e) {

			System.out.println("Database access error: " + e.getMessage());
			databaseLogger.log("Cancel Discount", "/order/Canceldiscount", orderNo, 500, e.getMessage(), createdBy);
		} catch (Exception e) {

			System.out.println("An error occurred: " + e.getMessage());
			databaseLogger.log("Cancel Discount", "/order/Canceldiscount", orderNo, 500, e.getMessage(), createdBy);
		}
		databaseLogger.log("Cancel Discount", "/order/Canceldiscount", orderNo, 200, response, createdBy);
		return response;
	}

	public int updateCalDiscountRate(String orderNo, String createdBy) {
		int response = 0;
		try {
			response = orderRepositoryJdbc.updateCalDiscountRate(orderNo);

			orderRepositoryJdbc.updateCalTotalOrder();
			orderRepositoryJdbc.updateStatusCalDiscountByOrderNo(orderNo);

		} catch (DataAccessException e) {

			System.out.println("Database access error: " + e.getMessage());
			databaseLogger.log("Update Discount", "/order/update discount", orderNo, 500, e.getMessage(), createdBy);
		} catch (Exception e) {

			System.out.println("An error occurred: " + e.getMessage());
			databaseLogger.log("Update Discount", "/order/update discount", orderNo, 500, e.getMessage(), createdBy);
		}
		databaseLogger.log("Cancel Discount", "/order/Canceldiscount", orderNo, 200, response, createdBy);
		return response;
	}

	// ดั้งเดิม
	public ResponseDTO checkStock(String orderNo, List<String> busName, String empId) {
		ResponseDTO response = new ResponseDTO();
		int total = 0;

		try {

			total = orderRepositoryJdbc.updateOrderDetailbyOrderNoAndEmpId(orderNo, busName, empId);

			if (total > 0) {
				orderRepositoryJdbc.insertOrderReserved(orderNo, busName, empId);
				response.setMessage("Update stock is success for order: " + orderNo);
				response.setTotalSuccess(total);

			} else {
				response.setMessage("Update stock is fail for order: " + orderNo);
				response.setTotalSuccess(0);
			}

		} catch (DataAccessException e) {
			System.out.println("Database access error: " + e.getMessage());
			// databaseLogger.log("Update Discount", "/order/update discount", orderNo, 500,
			// e.getMessage(), empId);
		} catch (Exception e) {
			System.out.println("An error occurred: " + e.getMessage());
			// databaseLogger.log("Update Discount", "/order/update discount", orderNo, 500,
			// e.getMessage(), empId);
		}

		// Final logging regardless of update status
		// databaseLogger.log("Cancel Discount", "/order/Canceldiscount", orderNo, 200,
		// response, empId);
		return response;
	}

	public ResponseDTO checkEachStock(String orderNo, String productName, String color, List<String> busName,
			String empId) {
		ResponseDTO response = new ResponseDTO();
		int total = 0;

		try {

			total = orderRepositoryJdbc.updateEachOrderDetailbyOrderNoAndEmpId(orderNo, productName, color, busName,
					empId);

			if (total > 0) {
				orderRepositoryJdbc.insertEachOrderReserved(orderNo, productName, color, busName, empId);
				response.setMessage("Update each stock is success for order: " + orderNo);
				response.setTotalSuccess(total);

			} else {
				response.setMessage("Update each stock is fail for order: " + orderNo);
				response.setTotalSuccess(0);
			}

		} catch (DataAccessException e) {
			System.out.println("Database access error: " + e.getMessage());
		} catch (Exception e) {
			System.out.println("An error occurred: " + e.getMessage());
		}

		return response;
	}

	@Transactional
	public ResponseDTO checkStockUpdateByCenter(String orderNo, String empId) {
		ResponseDTO response = new ResponseDTO();
		
		try {
			OrderHead checkStatus = orderHeadRepository.findByOrderNo(orderNo);
			OrderHead orderHead = checkStatus;
			if (checkStatus == null || checkStatus.getStepId() != 20) {
				response.setMessage("Step is not Received!");
				response.setTotalFail(1);
				return response;
			}

			List<OrderDetail> orderData = orderDetailRepository.findByOrderNo(orderNo);
			boolean allChecked = orderData.stream().allMatch(od -> od.getCheckStockBy() != null);

			if (!allChecked) {
				response.setMessage("Error! Order detail is not all check stock for order: " + orderNo);
				response.setTotalFail(1);
				return response;
			}

			orderHead.setStepId(22);
			orderHead.setUpdateDateCheckQty(new Date());
			orderHead.setUpdateByCheckQty(empId);

			OrderHead updatedOrderHead = orderHeadRepository.save(orderHead);

			// int updateStep = orderHeadRepository.updateStepIdByOrderNo(orderNo, empId);
			if (updatedOrderHead == null) {
				response.setMessage("Stock update failed");
				response.setTotalFail(1);
				return response;
			}

			ResponseDTO assignStockSkuUpdate = orderRepositoryJdbc.processAssignStockSkuUpdate(orderNo);

			response.setMessage(assignStockSkuUpdate.getMessage());
			response.setTotalSuccess(1);
			
			if (response.getTotalSuccess() == 1) {
				// entityManager.flush();
				// entityManager.clear();
				stepService.updateStep(updatedOrderHead, orderNo, empId);
			}
		} catch (DataAccessException e) {
			response.setMessage("Database access error: " + e.getMessage());
			response.setTotalFail(1);
			System.out.println("Database access error: " + e.getMessage());

		} catch (Exception e) {
			response.setMessage("An error occurred: " + e.getMessage());
			response.setTotalFail(1);
			System.out.println("An error occurred: " + e.getMessage());
		}
	
		return response;
	}

	public ResponseDTO updateStockByOrder(String orderNo) {
		ResponseDTO response = new ResponseDTO();
		try {
			response = orderRepositoryJdbc.processUpdateStockByOrderNo(orderNo);

		} catch (DataAccessException e) {
			System.out.println("Database access error: " + e.getMessage());
			// databaseLogger.log("Update Discount", "/order/update discount", orderNo, 500,
			// e.getMessage(), empId);
		} catch (Exception e) {
			System.out.println("An error occurred: " + e.getMessage());
			// databaseLogger.log("Update Discount", "/order/update discount", orderNo, 500,
			// e.getMessage(), empId);
		}
		return response;
	}

	public ResponseDTO checkOrderAllCheckStock(String orderNo) {
		ResponseDTO response = new ResponseDTO();

		List<OrderDetail> orderData = orderDetailRepository.findByOrderNo(orderNo);
		boolean allChecked = orderData.stream().allMatch(od -> od.getCheckStockBy() != null);
		if (allChecked) {
			response.setMessage("Success");
		} else {
			response.setMessage("Fail");
		}

		return response;
	}

	public OrderProfile findPendingByOrderNo(String orderNo) {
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

		List<Product> productList = new ArrayList<>();
		List<Product> pdData = orderRepositoryJdbc.findProductByOrderNo(orderNo);
		for (Product prod : pdData) {
			Product product = new Product();
			product.setProductId(prod.getProductId());
			product.setProductName(prod.getProductName());
			product.setProductTypeId(prod.getProductTypeId());
			product.setProductTypeName(prod.getProductTypeName());

			List<ProductDetail> productDetailList = new ArrayList<>();
			List<ProductDetail> pdDetailData = orderRepositoryJdbc.findProductDetailByOrderNoAndProductId(orderNo,
					prod.getProductId());
			for (ProductDetail pdDetail : pdDetailData) {
				ProductDetail productDetail = new ProductDetail();
				productDetail.setColor(pdDetail.getColor());

				if (pdDetail.getFilePath() != null && !pdDetail.getFilePath().isEmpty()) {
					productDetail.setFilePath(pdDetail.getFilePath());
				} else {
					productDetail.setFilePath("");
				}

				List<CartItem> itemList = new ArrayList<>();
				// List<CartItem> itemData =
				// orderRepositoryJdbc.findCartItemByOrderNoAndProductIdAndColor(orderNo,
				// prod.getProductId(), pdDetail.getColor());

				List<OrderDetail> itemData = orderDetailRepository.findByOrderNoAndProductIdAndColor(orderNo,
						prod.getProductId(), pdDetail.getColor());
				for (OrderDetail oDtDetail : itemData) {
					ProductCupSize cupSize = productCupSizeRepository.findByProductIdAndCupAndSize(
							oDtDetail.getProductId(), oDtDetail.getCup(), oDtDetail.getSize());

					if (itemData != null) {
						CartItem item = new CartItem();
						item.setSeqNo(oDtDetail.getSeqNo());
						item.setCup(cupSize.getCup());
						// item.setSize(cupSize.getSize());
						item.setCupSap(cupSize.getCupSap());
						// item.setSizeSap(cupSize.getSizeSap());
						item.setReqQty(oDtDetail.getReqQty());
						item.setPrice(cupSize.getPrice());
						itemList.add(item);

					}

					// detail.setItems(items);
					// details.add(detail);
				}

				productDetail.setItems(itemList);
				productDetailList.add(productDetail);
			}
			product.setProductDetails(productDetailList);
			productList.add(product);
		}
		response.setProducts(productList);
		return response;
	}

	/**
	 * @param orderNo
	 * @param empId
	 * @return
	 */
	public List<SalesOrderRequestDTO> findOrderDataForCreateSales(String orderNo, String empId) {
		List<OrderRateDTO> listOrders = orderRepositoryJdbc.findOrderRateByOrderNo(orderNo);

		Set<OrderRateDTO> rateDisc = new HashSet<>();
		for (OrderRateDTO ord : listOrders) {
			OrderRateDTO rate = new OrderRateDTO();
			rate.setOrderNo(ord.getOrderNo());
			rate.setDiscountRate(ord.getDiscountRate());
			rateDisc.add(rate);
		}

		ArrayList<OrderRateDTO> rateOrder = new ArrayList<OrderRateDTO>();
		for (OrderRateDTO x : rateDisc) {
			rateOrder.add(x);
		}
		sort(rateOrder);

		List<SalesOrderRequestDTO> salesRq = new ArrayList<SalesOrderRequestDTO>();
		for (OrderRateDTO orRate : rateOrder) {

			List<String> listRefId = orderRepositoryJdbc.findRefIdByOrderNoAndDiscountRate(orderNo,
					orRate.getDiscountRate().intValue());

			for (String refId : listRefId) {

				SalesOrderRequestDTO rq = orderRepositoryJdbc
						.findOrderSalesDataHeadRequestByOrderNo(orRate.getOrderNo(), orRate.getDiscountRate());

				List<SalesOrderItemDTO> oritem = orderRepositoryJdbc.findOrderSalesDataDetailRequestByRefId(refId,
						orRate.getDiscountRate());

				for (SalesOrderItemDTO orItm : oritem) {
					orItm.setOrd_no(orItm.getRef_id());
					orItm.setRef_id(orRate.getOrderNo());
				}

				rq.setList_obj_cmy_oritem(oritem);
				rq.setDiscperc(orRate.getDiscountRate().toString());
				rq.setOrd_no(refId);
				rq.setRef_id(orRate.getOrderNo());
				rq.setUserid(empId);

				TwcUsers useremp = twcUserService.findUserByEmpId(empId);
				rq.setUsername(useremp.getEmpNameEn());
				rq.setLastname(useremp.getEmpSurnameEn());
				salesRq.add(rq);
			}
		}

		return salesRq;
	}

	public Page<SaleOrderPrintPackingDTO> getOrderPackingList(String startDate, String endDate, String search,
			int pageNo, int rowsPerPage) {
		List<SaleOrderPrintPackingDTO> items = orderRepositoryJdbc.findPackingItemsByOrderNoAndSalesOrderNo(startDate,
				endDate, search, pageNo, rowsPerPage);
		long totalCount = orderRepositoryJdbc.countPackingItems(startDate, endDate, search);

		Pageable pageable = PageRequest.of(pageNo, rowsPerPage);
		return new PageImpl<>(items, pageable, totalCount);
	}

	public void generateReport(HttpServletResponse response, String orderno) {
		try {
			List<SaleOrderPrintPackingDTO> data = orderRepositoryJdbc.findByOrderNoAndBillingDate(orderno);

			if (data.isEmpty()) {
<<<<<<< HEAD
				response.sendError(HttpServletResponse.SC_NOT_FOUND,
						"No data found for orderNos: " + orderno);
=======
				response.sendError(HttpServletResponse.SC_NOT_FOUND, "No data found for orderNos: " + orderno);
>>>>>>> 7e5f5c52844fa18faf1868e492f48f2d400cd479
				return;
			}

			File reportFile = ResourceUtils.getFile("classpath:PrintPackingReport.jrxml");
			JasperReport jasperReport = JasperCompileManager.compileReport(reportFile.getAbsolutePath());

			JRBeanCollectionDataSource dataSource = new JRBeanCollectionDataSource(data);

			Map<String, Object> parameters = new HashMap<>();
			parameters.put("ReportTitle", "Barcode39");
			parameters.put("net.sf.jasperreports.awt.ignore.missing.font", "true");
			parameters.put("net.sf.jasperreports.default.font.name", "TH SarabunPSK");

			JasperPrint jasperPrint = JasperFillManager.fillReport(jasperReport, parameters, dataSource);

			JRPdfExporter exporter = new JRPdfExporter();
			exporter.setExporterInput(new SimpleExporterInput(jasperPrint));
			exporter.setExporterOutput(new SimpleOutputStreamExporterOutput(response.getOutputStream()));
			exporter.exportReport();
		} catch (IOException | JRException e) {
			try {
				response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Failed to generate report.");
			} catch (IOException ioException) {
				ioException.printStackTrace();
			}
		}
	}

	public void generateSummaryReport(HttpServletResponse response, String orderno) {
		try {
			List<SaleOrderPrintPackingDTO> data = orderRepositoryJdbc.findSummaryReportOrderNo(orderno);

			if (data.isEmpty()) {
<<<<<<< HEAD
				response.sendError(HttpServletResponse.SC_NOT_FOUND,
						"No data found for orderNos: " + orderno);
=======
				response.sendError(HttpServletResponse.SC_NOT_FOUND, "No data found for orderNos: " + orderno);
>>>>>>> 7e5f5c52844fa18faf1868e492f48f2d400cd479
				return;
			}

			File reportFile = ResourceUtils.getFile("classpath:OrderSummaryReport.jrxml");
			JasperReport jasperReport = JasperCompileManager.compileReport(reportFile.getAbsolutePath());

			JRBeanCollectionDataSource dataSource = new JRBeanCollectionDataSource(data);

			Map<String, Object> parameters = new HashMap<>();
			parameters.put("net.sf.jasperreports.awt.ignore.missing.font", "true");
			parameters.put("net.sf.jasperreports.default.font.name", "TH SarabunPSK");

			JasperPrint jasperPrint = JasperFillManager.fillReport(jasperReport, parameters, dataSource);

			JRPdfExporter exporter = new JRPdfExporter();
			exporter.setExporterInput(new SimpleExporterInput(jasperPrint));
			exporter.setExporterOutput(new SimpleOutputStreamExporterOutput(response.getOutputStream()));
			exporter.exportReport();
		} catch (IOException | JRException e) {
			try {
				response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Failed to generate report.");
			} catch (IOException ioException) {
				ioException.printStackTrace();
			}
		}
	}

	public List<OrderSAPInfo> OrderSAPInfomationByOrderNo(String orderNo) {
		List<OrderSAPInfo> listOrders = orderRepositoryJdbc.findOrderSAPInfomationByOrderNo(orderNo);
		return listOrders;
	}

	public static void sort(ArrayList<OrderRateDTO> list) {

		list.sort((o1, o2) -> o1.getDiscountRate().compareTo(o2.getDiscountRate()));
	}

	public int updateStepFlow(int stepId, String orderNo, String empId) {
		return orderRepositoryJdbc.updateStepFlow(stepId, orderNo, empId);
	}

	public OrderHead findOrderHeadByOrderNo(String orderNo) {
		return orderHeadRepository.findByOrderNo(orderNo);
	}

	public TotalOrderWaitCreateSales getCountTotalOrderDataWaitCreateSales() {
		return orderRepositoryJdbc.getCountTotalOrderDataWaitCreateSales();
	}

	public List<StatusOrderDetailDTO> getStatusOrderDetail(String orderNo, List<String> busName) {
		List<StatusOrderDetailDTO> response = new ArrayList<>();
		try {
			response = orderRepositoryJdbc.getStatusOrderDetail(orderNo, busName);
		} catch (DataAccessException e) {
			System.out.println("Database access error: " + e.getMessage());
		} catch (Exception e) {
			System.out.println("An error occurred: " + e.getMessage());
		}
		return response;
	}

	public void updateStockQty(String orderNo) {
		try {
			ResponseDTO response = orderRepositoryJdbc.processUpdateStockByOrderNo(orderNo);
				if (response.getMessage().equals("Success")) {
					approveOrdersRepositoryJdbc.updateTotalRequired(orderNo);
				}
		} catch (DataAccessException e) {
			System.out.println("Database access error: " + e.getMessage());
		} catch (Exception e) {
			System.out.println("An error occurred: " + e.getMessage());
		}
	}

}
