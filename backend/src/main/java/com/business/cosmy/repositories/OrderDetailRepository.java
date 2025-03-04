package com.business.cosmy.repositories;

import java.math.BigInteger;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.OrderDetail;

public interface OrderDetailRepository extends JpaRepository<OrderDetail,Integer>{

	List<OrderDetail> findByOrderNo(String orderNo);

	List<OrderDetail> findByOrderNoAndProductIdAndColor(String orderNo, Integer productId, String color);

}
