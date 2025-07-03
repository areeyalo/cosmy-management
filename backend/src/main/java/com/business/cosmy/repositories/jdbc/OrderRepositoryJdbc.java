package com.business.cosmy.repositories.jdbc;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.CartItem;
import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.DiscountRateOrder;
import com.business.cosmy.dto.OrderDTO;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.OrderRateDTO;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.dto.StatusOrderDetailDTO;
import com.business.cosmy.dto.StockItem;
import com.business.cosmy.dto.TotalOrderWaitCreateSales;
import com.business.cosmy.dto.salesOrder.SalesOrderRequest.SalesOrderRequestDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.DetailSAPData;
import com.business.cosmy.dto.salesOrder.SaleOrderPrintPacking.SaleOrderPrintPackingDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.OrderSAPInfo;
import com.business.cosmy.dto.salesOrder.SalesOrderRequest.SalesOrderItemDTO;

public interface OrderRepositoryJdbc {

	Page<OrderDTO> findAll(Integer stepId, Pageable pageable);

	Page<OrderDTO> findAllCheckStock(List<String> busName, Integer stepId, Pageable pageable);

	OrderProfile findOrderProfileByOrderNo(String orderNo);

	List<Product> findProductByOrderNoAndBusName(String orderNo, List<String> busName);

	List<Product> findProductByOrderNo(String orderNo);

	List<ProductDetail> findProductDetailByOrderNoAndProductId(String orderNo, Integer productId);

	List<ProductDetail> findProductDetailNotConfirmQtyByOrderNoAndProductId(String orderNo, Integer productId);

	List<CartItem> findCartItemByOrderNoAndProductIdAndColor(String orderNo, Integer productId, String color);

	List<StockItem> findStockItemByProductNameAndCupAndSizeAndColor(String productName, String cup, String size,
			String color);

	void updateStatusCheckQtyByOrderNo(String orderNo);

	void updateStatusCalDiscountByOrderNo(String orderNo);

	List<DiscountRateOrder> findTempByOrderNo(String orderNo);

	List<DiscountRateOrder> findByOrderNo(String orderNo);

	List<Product> findProductOrderDetailByOrderNo(String orderNo);

	List<Product> findTempCalProductByRefIdAndCheckQty(String refId);

	List<Product> findCalProductByOrderNoAndCheckQty(String orderNo);

	List<Product> findCalProductByRefIdAndCheckQty(String refId);

	List<ProductDetail> findProductDetailByOrderNoAndDiscountRateAndProductId(
			String orderNo, Integer discountRate, Integer productId);

	List<ProductDetail> findProductDetailByRefIdAndDiscountRateAndProductIdAndCheckStock(
			String refId, Integer discountRate, Integer productId);

	List<CartItemDiscountRate> findTempProductDetailByRefIdAndDiscountRateAndProductIdAndColor(
			String refId, Integer discountRate, Integer productId, String color);

	List<CartItemDiscountRate> findCartItemByOrderNoAndDiscountRateAndProductIdAndColor(
			String orderNo, Integer discountRate, Integer productId, String color);

	List<CartItemDiscountRate> findCartItemByRefIdAndDiscountRateAndProductIdAndColor(
			String refId, Integer discountRate, Integer productId, String color);

	List<CartItemDiscountRate> findCartItemSalesByRefIdAndDiscountRateAndProductIdAndColor(
			String refId, Integer discountRate, Integer productId, String color);

	List<CartItemDiscountRate> findCartItemNoCalByOrderNoAndProductIdAndColorAndCheckStock(
			String orderNo, Integer productId, String color, Integer checkStock);

	List<ProductDetail> findTempProductDetailByRefIdAndDiscountRateAndProductId(
			String refId, Integer discountRate, Integer productId);

	List<OrderRateDTO> findOrderRateByOrderNo(String orderNo);

	int insertToTempOrderRate(String orderNo);

	int insertToTempTotalOrder(int contractId);

	int findContractId(String orderNo);

	int testRunCalDiscountRate(int contractId, String orderNo, String createdBy);

	int updateOrderDetailbyOrderNoAndEmpId(String orderNo, List<String> busName, String empId);

	int updateEachOrderDetailbyOrderNoAndEmpId(String orderNo, String productName, String color, List<String> busName,
			String empId);

	ResponseDTO processAssignStockSkuUpdate(String orderNo);

	ResponseDTO processUpdateStockByOrderNo(String orderNo);

	ResponseDTO processUpdateStockByItemStyle(String mat_sku_6);

	ResponseDTO processUpdateStockAll();

	// ดั้งเดิม
	int insertOrderReserved(String orderNo, List<String> busName, String empId);

	int insertEachOrderReserved(String orderNo, String productName, String color, List<String> busName, String empId);

	int deleteByContractId(int contractId);

	int deleteOrderRateByOrderNo(String orderNo);

	int insertToTempDiscountRate(int contractId);

	int deleteTempDiscountRateByContractId(int contractId);

	int updateActiveDiscountRateByContractId(int contractId);

	List<OrderSAPInfo> findOrderSAPInfomationByOrderNo(String orderNo);

	List<DetailSAPData> findOrderDetailSAPDataByOrderNo(String orderNo);

	SalesOrderRequestDTO findOrderSalesDataHeadRequestByOrderNo(String orderNo, Double discountRate);

	long countPackingItems(String startDate, String endDate, String search);

	List<SaleOrderPrintPackingDTO> findPackingItemsByOrderNoAndSalesOrderNo(String startDate, String endDate,
			String search, int pageNo, int rowsPerPage);
	List<SalesOrderItemDTO> findOrderSalesDataDetailRequestByRefId(String refId, Double discountRate);

	List<SaleOrderPrintPackingDTO> findByOrderNoAndBillingDate(String orderno);

	List<SaleOrderPrintPackingDTO> findSummaryReportOrderNo(String orderno);

	int updateStepFlow(int stepId, String orderNo, String empId);

	int updateCalDiscountRate(String orderNo);

	int updateCalTotalOrder();

	List<Product> findProductByOrderNoAndCheckQty(String orderNo);

	int deleteByOrderNoAndContractId(String orderNo, int contractId);

	TotalOrderWaitCreateSales getCountTotalOrderDataWaitCreateSales();

	List<StatusOrderDetailDTO> getStatusOrderDetail(String orderNo, List<String> busName);

	List<String> findRefIdByOrderNoAndDiscountRate(String orderNo, Integer discountRate);

	List<String> findRefIdTempByOrderNoAndDiscountRate(String orderNo, Integer discountRate);
}
