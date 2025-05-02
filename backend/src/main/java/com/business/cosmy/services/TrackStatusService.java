package com.business.cosmy.services;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
//import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.CartItem;
import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.CompanyResponse;
import com.business.cosmy.dto.DiscountRateOrder;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.OrderResponse;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.StepIdGroupDTO;
import com.business.cosmy.dto.StockItem;
import com.business.cosmy.dto.TrackStatusDTO;
import com.business.cosmy.dto.TrackStatusResponse;
import com.business.cosmy.dto.StepIdGroupDTO;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.OrderDetail;
import com.business.cosmy.entity.OrderHead;
import com.business.cosmy.entity.ShippingAddress;
//import com.business.cosmy.entity.Carts;
import com.business.cosmy.repositories.CompanyRepository;
import com.business.cosmy.repositories.OrderDetailRepository;
import com.business.cosmy.repositories.OrderHeadRepository;
import com.business.cosmy.repositories.ShippingAddressRepository;
import com.business.cosmy.repositories.jdbc.OrderRepositoryJdbc;

// import com.business.cosmy.entity.ColorHex;
// import com.business.cosmy.exception.CustomException;

//import com.business.cosmy.repositories.TrackStatusRepository;
import com.business.cosmy.repositories.jdbc.TrackStatusRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

//import jakarta.transaction.Transactional;

@Service

public class TrackStatusService {

	// @Autowired
	// TrackStatusRepository trackStatusRepository;
	@Autowired
	OrderHeadRepository orderHeadRepository;

	@Autowired
	OrderDetailRepository orderDetailRepository;

	@Autowired
	OrderRepositoryJdbc orderRepositoryJdbc;

	@Autowired
	TrackStatusRepositoryJdbc trackStatusRepositoryJdbc;

	@Autowired
	CompanyRepository companyRepository;

	@Autowired
	ShippingAddressRepository shippingAddressRepository;

	@Autowired
	DatabaseLogger databaseLogger;

	public TrackStatusResponse findByCustomerId(Integer pageNo, Integer pageSize, String sortBy, String search,
			String startDate, String endDate, Integer filterId_group) {
		// Sort sort = Sort.by(Sort.Direction.ASC, "orderNo");
		Sort sort;
		if (sortBy == null || sortBy.isEmpty()) {
			sort = Sort.by(Sort.Order.desc("orderDate")).and(Sort.by(Sort.Order.asc("stepId_group")));
		} else {
			List<Sort.Order> orders = Arrays.stream(sortBy.split(","))
					.map(field -> {
						switch (field.trim()) {
							case "orderDate":
								return Sort.Order.desc("orderDate");
							case "stepId_group":
								return Sort.Order.asc("stepId_group");
							default:
								throw new IllegalArgumentException("Invalid sort field: " + field);
						}
					})
					.collect(Collectors.toList());

			sort = Sort.by(orders);
		}
		Pageable paging = PageRequest.of(pageNo, pageSize, sort);
		TrackStatusResponse result = trackStatusRepositoryJdbc.findByCustomerId(paging, search, startDate, endDate,
				filterId_group);
		Page<TrackStatusDTO> pagingTrackList = new PageImpl<>(result.getTrackStatusList(), paging, result.getTotal());

		List<TrackStatusDTO> listTrackStatus = pagingTrackList.getContent();

		TrackStatusResponse result2 = new TrackStatusResponse();
		result2.setTrackStatusList(listTrackStatus);
		result2.total = result.getTotal();
		// System.out.println("Service result: " + result.getContent());
		return result;
	}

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
		response.setStepId_group(opData.getStepId_group());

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
		response.setStepId_group(opData.getStepId_group());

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
		response.setStepId_group(opData.getStepId_group());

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

				List<CartItemDiscountRate> itemList = new ArrayList<>();
				List<CartItemDiscountRate> itemData = orderRepositoryJdbc
						.findCartItemNoCalByOrderNoAndProductIdAndColor(orderNo, prod.getProductId(),
								pdDetail.getColor(), 1);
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
		response.setStepId_group(opData.getStepId_group());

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

	public List<StepIdGroupDTO> getStepIdGroup() {
		return trackStatusRepositoryJdbc.getStepIdGroup();
	}

}
