package com.business.cosmy.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.business.cosmy.entity.OrderHead;

import jakarta.transaction.Transactional;

public interface OrderHeadRepository extends JpaRepository<OrderHead, Integer> {

	OrderHead findByOrderNo(String orderNo);

	@Modifying(clearAutomatically = true)
	@Transactional
	@Query("UPDATE OrderHead o SET o.stepId = 22, o.updateDateCheckQty = CURRENT_TIMESTAMP, o.updateByCheckQty = :empId WHERE o.orderNo = :orderNo")
	int updateStepIdByOrderNo(@Param("orderNo") String orderNo, @Param("empId") String empId);

	@Modifying
	@Transactional
	@Query("UPDATE OrderHead o SET o.stepId = 24, o.updateDateCalDisRate = CURRENT_TIMESTAMP, o.updateByCalDisRate = :empId WHERE o.orderNo = :orderNo")
	int updateStepCalDisByOrderNo(@Param("orderNo") String orderNo, @Param("empId") String empId);
	
	@Modifying
	@Transactional
	@Query("UPDATE OrderHead o SET o.stepId = 39 WHERE o.orderNo = :orderNo")
	int updateStepStockShortage(@Param("orderNo") String orderNo);
	
	@Modifying
	@Transactional
	@Query("UPDATE OrderHead o SET o.stepId = 50, o.appvDate = CURRENT_TIMESTAMP, o.appvUserID = :empId WHERE o.orderNo = :orderNo")
	int updateStepApproveByOrderNo(@Param("orderNo") String orderNo, @Param("empId") String empId);

}
