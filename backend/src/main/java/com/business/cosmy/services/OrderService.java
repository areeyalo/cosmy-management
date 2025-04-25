package com.business.cosmy.services;

import java.math.BigInteger;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.CartItem;
import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.DetailSAPData;
import com.business.cosmy.dto.DiscountRateOrder;
import com.business.cosmy.dto.OrderDTO;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.OrderSAPInfo;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.dto.StockItem;
import com.business.cosmy.entity.Contracts;
import com.business.cosmy.entity.DiscountRate;
import com.business.cosmy.entity.OrderDetail;
import com.business.cosmy.entity.OrderHead;
import com.business.cosmy.entity.ProductCupSize;
import com.business.cosmy.entity.TotalOrderDiscounted;
import com.business.cosmy.repositories.ContractRepository;
import com.business.cosmy.repositories.DiscountRepository;
import com.business.cosmy.repositories.OrderDetailRepository;
import com.business.cosmy.repositories.OrderHeadRepository;
import com.business.cosmy.repositories.ProductCupSizeRepository;
import com.business.cosmy.repositories.TotalOrderDiscountedRepository;
import com.business.cosmy.repositories.jdbc.OrderRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

@Service
public class OrderService {

	@Autowired
	OrderRepositoryJdbc orderRepositoryJdbc;

	@Autowired
	TotalOrderDiscountedRepository totalOrderDiscountedRepository;

	@Autowired
	OrderHeadRepository orderHeadRepository;

	@Autowired
	OrderDetailRepository orderDetailRepository;

	@Autowired
	ProductCupSizeRepository productCupSizeRepository;

	@Autowired
	DatabaseLogger databaseLogger;

	@Autowired
	StepService stepService;

	@PersistenceContext
	EntityManager entityManager;

	@Autowired
	DiscountRepository discountRepository;

	@Autowired
	FunctionService funcServcie;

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
	public OrderProfile findByOrderNoAndBusName(String orderNo, List<String> busName) {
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
						.findCartItemNoCalByOrderNoAndProductIdAndColor(orderNo, prod.getProductId(),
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
						item.setPrice(imDetail.getPrice());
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
		for (DiscountRateOrder rateRes : rate) {
			DiscountRateOrder discountRate = new DiscountRateOrder();
			discountRate.setDiscountRate(rateRes.getDiscountRate());

			List<Product> productList = new ArrayList<>();
			List<Product> pdData = orderRepositoryJdbc.findCalProductByOrderNoAndCheckQty(orderNo);
			for (Product prod : pdData) {
				Product product = new Product();
				product.setProductId(prod.getProductId());
				product.setProductName(prod.getProductName());
				product.setProductTypeId(prod.getProductTypeId());
				product.setProductTypeName(prod.getProductTypeName());

				List<ProductDetail> productDetailList = new ArrayList<>();
				List<ProductDetail> pdDetailData = orderRepositoryJdbc
						.findCalProductDetailByOrderNoAndDiscountRateAndProductId(orderNo, rateRes.getDiscountRate(),
								prod.getProductId());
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
							.findTempCartItemByOrderNoAndDiscountRateAndProductIdAndColor(orderNo,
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
							item.setPrice(imDetail.getPrice());
							item.setTotalPrice(imDetail.getTotalPrice());
							item.setDiscountPrice(imDetail.getDiscountPrice());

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
		response.setDiscountData(rateList);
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
			DiscountRateOrder discountRate = new DiscountRateOrder();
			discountRate.setDiscountRate(rateRes.getDiscountRate());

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

					List<CartItemDiscountRate> itemList = new ArrayList<>();
					List<CartItemDiscountRate> itemData = orderRepositoryJdbc
							.findCartItemByOrderNoAndDiscountRateAndProductIdAndColor(orderNo,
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
							item.setPrice(imDetail.getPrice());
							item.setTotalPrice(imDetail.getTotalPrice());
							item.setDiscountPrice(imDetail.getDiscountPrice());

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
		response.setDiscountData(rateList);
		return response;
	}

	public int calculateDiscountRate(String orderNo, String createdBy) {
		int response = 0;
		try {
			// Step 1: Insert Data to Temp Order D Rate
			orderRepositoryJdbc.insertToTempOrderRate(orderNo);

			// Step 2 : Find ContractId by OrderNo
			int contractId = orderRepositoryJdbc.findContractId(orderNo);

			if (contractId > 0) {
				List<TotalOrderDiscounted> totOrderDisc = totalOrderDiscountedRepository.findByContractId(contractId);
				if (totOrderDisc.size() > 0) {
					orderRepositoryJdbc.insertToTempTotalOrder(contractId);
				}

				List<DiscountRate> discount = discountRepository.findAllByContractId(contractId);
				if (discount.size() > 0) {
					orderRepositoryJdbc.insertToTempDiscountRate(contractId);
				}

				// Step 3: Run sp_process_cal_discount_rate
				response = orderRepositoryJdbc.testRunCalDiscountRate(contractId, orderNo, createdBy);
			}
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
			orderRepositoryJdbc.deleteByContractId(contractId);
			response = orderRepositoryJdbc.deleteOrderRateByOrderNo(orderNo);
			orderRepositoryJdbc.deleteTempDiscountRateByContractId(contractId);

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
			int contractId = orderRepositoryJdbc.findContractId(orderNo);

			response = orderRepositoryJdbc.updateCalDiscountRate(orderNo);

			orderRepositoryJdbc.updateCalTotalOrder();
			orderRepositoryJdbc.updateStatusCalDiscountByOrderNo(orderNo);
			orderRepositoryJdbc.updateActiveDiscountRateByContractId(contractId);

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

	public ResponseDTO checkStockUpdateByCenter(String orderNo, String empId) {
		ResponseDTO response = new ResponseDTO();

		try {
			ResponseDTO updateStepCheckStock = stepService.updateStepCheckStock(orderNo, empId);

			if (updateStepCheckStock.getTotalSuccess() == 1) {

				ResponseDTO funcAssignStockSku = funcServcie.assignStockSkuUpdate(orderNo);

				if (funcAssignStockSku.getTotalSuccess() == 1) {

					ResponseDTO updateLogStep = stepService.updateStep(orderNo, empId);

					if (updateLogStep.getTotalSuccess() == 1) {
						return updateLogStep;

					} else {
						return updateLogStep;
					}
				} else {
					return funcAssignStockSku;
				}
			} else {
				return updateStepCheckStock;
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

	public List<OrderSAPInfo> OrderSAPInfomationByOrderNo(String orderNo) {
		List<OrderSAPInfo> listOrders = orderRepositoryJdbc.findOrderSAPInfomationByOrderNo(orderNo);
		for (OrderSAPInfo ord : listOrders) {
			List<DetailSAPData> listDetail = orderRepositoryJdbc.findOrderDetailSAPDataByOrderNo(orderNo);
			ord.setDetailData(listDetail);
		}
		return listOrders;
	}

}
