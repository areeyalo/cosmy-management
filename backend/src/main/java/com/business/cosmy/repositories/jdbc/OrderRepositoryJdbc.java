package com.business.cosmy.repositories.jdbc;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.CartItem;
import com.business.cosmy.dto.OrderDTO;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.StockItem;

public interface OrderRepositoryJdbc {

	Page<OrderDTO> findAll(Pageable pageable);
	
	OrderProfile findOrderProfileByOrderNo(String orderNo);
	
	List<Product> findProductByOrderNo(String orderNo);
	
	List<ProductDetail> findProductDetailByOrderNoAndProductId(String orderNo , Integer productId);
	
	List<CartItem> findCartItemByOrderNoAndProductIdAndColor(String orderNo, Integer productId, String color);
	
	List<StockItem> findStockItemByProductNameAndCupAndSizeAndColor(String productName, String cup, Integer size, String color);
	
	void updateStatusCheckQtyByOrderNo(String orderNo);
}
