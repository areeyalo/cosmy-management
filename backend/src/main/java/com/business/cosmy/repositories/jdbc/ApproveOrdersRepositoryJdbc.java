package com.business.cosmy.repositories.jdbc;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.OrderDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.SalesItemDTO;
public interface ApproveOrdersRepositoryJdbc {

	Page<OrderDTO> findSaleOrder(Integer stepId, Pageable pageable);
	
	List<SalesItemDTO> findSalesItemByOrderNoAndDiscountRateAndProductIdAndColor(String orderNo,
			Integer discountRate, Integer productId, String color);
	
	void updateTotalRequired(String orderNo);
}
