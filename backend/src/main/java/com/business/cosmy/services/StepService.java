package com.business.cosmy.services;

import java.util.Date;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.entity.LogStepData;
import com.business.cosmy.entity.OrderHead;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.repositories.LogStepDataRepository;
import com.business.cosmy.repositories.OrderHeadRepository;
import com.business.cosmy.repositories.TwcUserRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Service
public class StepService {

	@Autowired
	OrderHeadRepository orderHeadRepository;

	@Autowired
	LogStepDataRepository logStepDataRepository;

	@Autowired
	TwcUserRepository twcUserRepository;

	@PersistenceContext
	private EntityManager entityManager;

	public ResponseDTO updateStep(OrderHead order, String orderNo, String empId) {

		ResponseDTO response = new ResponseDTO();

		try {
			// OrderHead order = orderHeadRepository.findByOrderNo(orderNo);
			if (order == null) {
				response.setTotalSuccess(0);
				response.setMessage("Order not found: " + orderNo);
				return response;
			}

			// entityManager.refresh(order); // ดึงข้อมูลล่าสุด

			Optional<TwcUsers> userOptional = twcUserRepository.findByEmpId(empId);
			if (!userOptional.isPresent()) {
				response.setTotalSuccess(0);
				response.setMessage("User not found: " + empId);
				return response;
			}
			TwcUsers user = userOptional.get();

			LogStepData log = new LogStepData();
			log.setLogId(UUID.randomUUID());
			log.setUserId(empId);
			log.setName(user.getEmpName());
			log.setSurName(user.getEmpSurname());
			log.setOrderId(order.getOrderId());
			log.setStepId(order.getStepId());
			log.setTimeStamp(new Date());

			logStepDataRepository.save(log);

			response.setTotalSuccess(1);
			response.setMessage(
					"Update Step success for order: " + order.getOrderNo() + ", Step: " + order.getStepId());
		} catch (Exception e) {
			response.setTotalFail(1);
			response.setMessage("Error updating step: " + e.getMessage());
		}
		return response;

	}

	public int insertLogStepData(Integer orderId, String orderNo, int stepId, String empId) {

		int add_succ = 0;
		Optional<TwcUsers> userOptional = twcUserRepository.findByEmpId(empId);
		TwcUsers user = userOptional.get();

		LogStepData log = new LogStepData();
		log.setLogId(UUID.randomUUID());
		log.setUserId(empId);
		log.setName(user.getEmpName());
		log.setSurName(user.getEmpSurname());
		log.setOrderId(orderId);
		log.setStepId(stepId);
		log.setTimeStamp(new Date());

		LogStepData log_add = new LogStepData();
		log_add = logStepDataRepository.save(log);

		if (log_add != null)
			add_succ = 1;

		return add_succ;
	}

}
