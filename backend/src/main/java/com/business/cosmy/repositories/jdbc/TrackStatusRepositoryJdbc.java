package com.business.cosmy.repositories.jdbc;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.DiscountRateOrder;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.StockItem;
import com.business.cosmy.dto.TrackStatusDTO;
import com.business.cosmy.dto.TrackStatusResponse;
import com.business.cosmy.dto.StepIdGroupDTO;

public interface TrackStatusRepositoryJdbc {
    TrackStatusResponse findByCustomerId(Pageable pageable, String search, String startDate, String endDate, Integer filterId_group);
    List<Product> findProductByOrderNoAndBusName(String orderNo, List<String> busName);
	
	List<Product> findProductByOrderNo(String orderNo);

    OrderProfile findOrderProfileByOrderNo(String orderNo);

    List<DiscountRateOrder> findByOrderNo(String orderNo);
	
	List<Product> findProductByOrderNoAndCheckQty(String orderNo);

    List<ProductDetail> findProductDetailByOrderNoAndDiscountRateAndProductId(String orderNo ,Integer discountRate, Integer productId);

    List<CartItemDiscountRate> findCartItemByOrderNoAndDiscountRateAndProductIdAndColor(
			String orderNo,Integer discountRate, Integer productId, String color);

    List<StockItem> findStockItemByProductNameAndCupAndSizeAndColor(String productName, String cup, Integer size, String color);

    List<StepIdGroupDTO> getStepIdGroup();
}

