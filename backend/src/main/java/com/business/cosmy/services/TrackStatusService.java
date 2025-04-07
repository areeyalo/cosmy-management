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

	public TrackStatusResponse findByCustomerId(Integer pageNo, Integer pageSize, String sortBy, String search, String startDate, String endDate, Integer filterId_group) { 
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
		TrackStatusResponse result = trackStatusRepositoryJdbc.findByCustomerId(paging, search, startDate, endDate, filterId_group);
       	Page<TrackStatusDTO> pagingTrackList = new PageImpl<>(result.getTrackStatusList(), paging, result.getTotal());
		  
		   List<TrackStatusDTO> listTrackStatus = pagingTrackList.getContent();

		   TrackStatusResponse result2 = new TrackStatusResponse();
		   result2.setTrackStatusList(listTrackStatus);
		   result2.total = result.getTotal();
		//System.out.println("Service result: " + result.getContent());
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
		List<Product> pdData = orderRepositoryJdbc.findProductByOrderNoAndCheckQty(orderNo);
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
								pdDetail.getColor());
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
			List<Product> pdData = orderRepositoryJdbc.findProductByOrderNoAndCheckQty(orderNo);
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

	public List<StepIdGroupDTO> getStepIdGroup () {
			return trackStatusRepositoryJdbc.getStepIdGroup();
		}

//     public OrderProfile createOrder(Integer shipNo,Carts requests) {
//     	 OrderProfile response = new OrderProfile();
//     	//  LocalDateTime currentDate = LocalDateTime.now();  
//     	//  response.setStartTime(currentDate);

//         OrderProfile opData = orderRepositoryJdbc.findOrderProfileByOrderNo(orderNo);

// 		response.setOrderNo(orderNo);
// 		response.setCustomerId(opData.getCustomerId());
// 		response.setCustName(opData.getCustName());
// 		response.setCustSurname(opData.getCustSurname());
// 		response.setOrderDate(opData.getOrderDate());
// 		response.setShipAddress(opData.getShipAddress());
// 		response.setShipDistrict(opData.getShipDistrict());
// 		response.setShipProvince(opData.getShipProvince());
// 		response.setShipPostcode(opData.getShipPostcode());
// 		response.setShipPhone(opData.getShipPhone());
// 		response.setStepId(opData.getStepId());
        
//         try {
//             OrderHead newOrder = new OrderHead();
//             newOrder.setOrderNo(requests.getOrderNo());
//             //newOrder.setOrderDate(currentDate);
//             newOrder.setCustomerId(requests.getCustomerId());
//             //newOrder.setCreatedDate(currentDate);
//             newOrder.setShipAddress(requests.getShipAddress());
//             newOrder.setShipDistrict(requests.getShipDistrict());
//             newOrder.setShipProvince(requests.getShipProvince());
//             newOrder.setShipPostcode(requests.getShipPostcode());
//             newOrder.setShipPhone(requests.getShipPhone());
//             newOrder.setStatusId("A");
//             newOrder.setStepId(10);
//             orderHeadRepository.save(newOrder);

//             for (Product products : requests.getProducts()) {
//                 for (ProductDetail details : products.getProductDetails()) {
//                     for (CartItem items : details.getItems()) {
//                         ProductCupsizeDTO cupSize = productRepositoryJdbc
//                                 .findStockQtyCupSizeByProductIdAndColorCodeAndCupAndSize(products.getProductId(),
//                                 		details.getColor(), items.getCup(), items.getSize());

//                         if(cupSize != null) {
//                         OrderDetail newDetail = new OrderDetail();
//                         newDetail.setOrderNo(requests.getOrderNo());
//                         newDetail.setSeqNo(items.getSeqNo());
//                         newDetail.setStyle(products.getProductName());
//                         newDetail.setCup(items.getCup() );
//                         newDetail.setSize(items.getSize());
//                         newDetail.setColor(details.getColor());
//                         newDetail.setReqQty(items.getReqQty());
//                         newDetail.setOrderQty(cupSize.getStockQtyTotal());
//                         newDetail.setProductId(products.getProductId());
//                         orderDetailRepository.save(newDetail);
//                         }else {
//                         	StockDTO stock = productRepositoryJdbc.findCheckStockBGK5(
//                         			products.getProductName(), details.getColor(), items.getCupSap(), items.getSizeSap());
//                         	OrderDetail newDetail = new OrderDetail();
//                             newDetail.setOrderNo(requests.getOrderNo());
//                             newDetail.setSeqNo(items.getSeqNo());
//                             newDetail.setStyle(products.getProductName());
//                             newDetail.setCup(items.getCup() );
//                             newDetail.setSize(items.getSize());
//                             newDetail.setColor(details.getColor());
//                             newDetail.setReqQty(items.getReqQty());
//                             newDetail.setOrderQty(stock.getStockQtyBgk5());
//                             newDetail.setProductId(products.getProductId());
//                             orderDetailRepository.save(newDetail);
//                         }
//                     }
//                 }
//             }
//             OrderShippingAddress shipAddress = new OrderShippingAddress();
//             ShippingAddress shipData = shippingAddressRepository.findShippingAddressByShipNo(shipNo);
//             shipAddress.setShipNo(shipNo);
//             shipAddress.setOrderNo(requests.getOrderNo());
//             shipAddress.setCustId(requests.getCustomerId());
//             shipAddress.setShipAddress(shipData.getShipAddress());
//             shipAddress.setShipDistrict(shipData.getShipDistrict());
//             shipAddress.setShipProvince(shipData.getShipProvince());
//             shipAddress.setShipPostcode(shipData.getShipPostcode());
//             shipAddress.setShipPhone(shipData.getShipPhone());
//             orderShippingAddressRepository.save(shipAddress);
            
//             response.setStatus("Success");
//             response.setCustomerId(requests.getCustomerId());
//             response.setCustName(requests.getCustName());
//             response.setCustSurname(requests.getCustSurname());
//             response.setOrderNo(requests.getOrderNo());
//             response.setCreateDate(currentDate);
//             response.setProducts(requests.getProducts());
//             response.setShipAddress(shipAddress);
//             response.setMessage("Order Completed.");
//         } catch (Exception e) {
//             response.setStatus("Failed");
//             response.setMessage("Error occurred: " + e.getMessage());
//             response.setErrorTime(currentDate);
//         }
        
//         response.setEndTime(currentDate);
//         return response;
//     }
    
//     public List<OrderHead> findByOrderHead() {
//     	return  orderHeadRepository.findAll();
//     }
    
//     public Carts findOrderInCarts(String orderNo) {
//         OrderHead orderHead = orderHeadRepository.findByOrderNo(orderNo);
//         Optional<Customers> custOpt = customersRepository.findById(orderHead.getCustomerId());
//         Customers cust = custOpt.orElseThrow(() -> new RuntimeException("Customer not found for ID: " + orderHead.getCustomerId()));
//         Carts cart = new Carts();
//         cart.setCustomerId(orderHead.getCustomerId());
//         cart.setCompanyId(cust.getCompanyId());
//         cart.setCustName(cust.getCustName());
//         cart.setCustSurname(cust.getCustSurname());
//         cart.setFlagDel("A".equals(orderHead.getStatusId()) ? "0" : "1".equals(orderHead.getStatusId()) ? "1" : null);
//         cart.setOrderNo(orderHead.getOrderNo());
//         cart.setCreateDate(orderHead.getCreatedDate());
//         cart.setStepId(orderHead.getStepId());
//         List<Product> products = new ArrayList<>();

//         // Fetch distinct styles in the order
//         List<String> styInOrder = orderDetailRepository.findDistinctStylesByOrderNo(orderNo);

//         for (String style : styInOrder) {
//             List<Products> prodList = productRepository.findByProductName(style);

//             for (Products oDtProd : prodList) {
//                 Product product = new Product();
//                 product.setProductId(oDtProd.getProductId());
//                 product.setProductName(oDtProd.getProductName());

//                 List<ProductDetail> details = new ArrayList<>();

//                 // Fetch distinct colors for the current product
//                 List<String> colorInOrder = orderDetailRepository.findDistinctColorsByOrderNoAndProductId(orderNo, oDtProd.getProductId());

//                 for (String color : colorInOrder) {
//                     ProductDetail detail = new ProductDetail();
//                     detail.setColor(color);

//                     List<ProductImages> productImg = productImageRepository.findListByProductIdAndImageHeadAndColorCode(
//                             oDtProd.getProductId(), 1, color);
                    
//                     if (productImg != null && !productImg.isEmpty()) {
//                         detail.setFilePath(productImg.get(0).getFilePath()); 
//                     } else {
//                         detail.setFilePath(""); 
//                     }

//                     List<CartItem> items = new ArrayList<>();

//                     // Fetch order details for the specific product and color
//                     List<OrderDetail> orderDetailList = orderDetailRepository.findByOrderNoAndProductIdAndColor(
//                             orderNo, oDtProd.getProductId(), color);

//                     for (OrderDetail oDtDetail : orderDetailList) {
//                         ProductCupSize cupSize = productCupSizeRepository.findByProductIdAndCupAndSize(
//                                 oDtDetail.getProductId(), oDtDetail.getCup(), oDtDetail.getSize());
                        
//                         if (cupSize != null) {
//                             CartItem item = new CartItem();
//                             item.setSeqNo(oDtDetail.getSeqNo());
//                             item.setCup(cupSize.getCup());
//                             item.setSize(cupSize.getSize());
//                             item.setCupSap(cupSize.getCupSap());
//                             item.setSizeSap(cupSize.getSizeSap());
//                             item.setReqQty(oDtDetail.getReqQty());
//                             item.setPrice(cupSize.getPrice());
//                             items.add(item);
//                         }
//                     }
//                     detail.setItems(items);
//                     details.add(detail);
//                 }
//                 product.setProductDetails(details);
//                 products.add(product);
//             }
//         }
//         cart.setProducts(products);
//         return cart;
//     }

// 	// public ShippingAddress findByOrderNo(String orderNo) {
//     // 	return shippingAddressRepository.findByOrderNo(orderNo);
//     // }

// // 	public List<TrackStatusDTO> findAll(){
// // 		List<TrackStatusDTO> arrayTrackstatus = new ArrayList<>();
// // 		List<Company> listData = companyRepository.findAll();
// // 		for(Company data :listData) {

// // 		//List<Company> listDataSubsidiary = companyRepository.findByParentCompany(data.getCompanyId());
// // 		if(data.getParentCompany() == null) {
// // 			TrackStatusDTO response = new TrackStatusDTO();
// // 			// response.setCompanyId(data.getCompanyId());
// // 			// response.setCompanyName(data.getCompanyName());
// // 			// response.setCompanyCode(data.getCompanyCode());
// // 			// response.setCompanyDesc(data.getCompanyDesc());
// // 			// response.setFlagDel(data.getFlagDel());
// // 			// response.setCustomerSAP(data.getCustomerSAP());
// // 			// response.setParentCompany(data.getParentCompany());

// // 			// response.setCompanyId(data.getCompanyId());
// // 			// response.setCompanyName(data.getCompanyName());
// // 			// response.setCompanyCode(data.getCompanyCode());
// // 			// response.setCompanyDesc(data.getCompanyDesc());
// // 			// response.setFlagDel(data.getFlagDel());
// // 			// response.setCustomerSAP(data.getCustomerSAP());
// // 			// response.setParentCompany(data.getParentCompany());

// // 			//response.setSubsidiaryCompany(listDataSubsidiary);

// // 			ShippingAddress ship =shippingAddressRepository.findByCompanyIdAndMainAddress(data.getCompanyId(), "1");
// // 			// response.setShippingAddress(ship);
// // arrayTrackstatus.add(response);
// // 		}
// // 		}
// // 		return arrayTrackstatus;
// // 	}
    
}
