package com.business.cosmy.services;

import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.entity.LogStepData;
import com.business.cosmy.entity.OrderDetail;
import com.business.cosmy.entity.OrderHead;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.repositories.LogStepDataRepository;
import com.business.cosmy.repositories.OrderDetailRepository;
import com.business.cosmy.repositories.OrderHeadRepository;
import com.business.cosmy.repositories.TwcUserRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;


@Service
public class StepService {

	@Autowired
	OrderHeadRepository orderHeadRepository;
	
	@Autowired
	OrderDetailRepository orderDetailRepository;

	@Autowired
	LogStepDataRepository logStepDataRepository;

	@Autowired
	TwcUserRepository twcUserRepository;
	
	@PersistenceContext
	private EntityManager entityManager;

	//Update Step 22 By Center
	public ResponseDTO updateStepCheckStock(String orderNo, String empId) {
		ResponseDTO response = new ResponseDTO();

	    try {
	        OrderHead checkStatus = orderHeadRepository.findByOrderNo(orderNo);
	        if (checkStatus == null || checkStatus.getStepId() != 20) {
	            response.setMessage("Step is not Received!");
	            response.setTotalFail(1);
	            return response;
	        }

	        List<OrderDetail> orderData = orderDetailRepository.findByOrderNo(orderNo);
	        boolean allChecked = orderData.stream().allMatch(od -> od.getCheckStockBy() != null);

	        if (!allChecked) {
	            response.setMessage("Error! Order detail is not all check stock for order: " + orderNo);
	            response.setTotalFail(1);
	            return response;
	        }

	        int updateStep = orderHeadRepository.updateStepIdByOrderNo(orderNo, empId);
	        if (updateStep == 0) {
	            response.setMessage("Stock update failed");
	            response.setTotalFail(1);
	            return response;
	        } else {
	            response.setMessage("Stock check updated successfully");
	            response.setTotalFail(0); 
	            response.setTotalSuccess(1);
	            response.setStepId(null);
	        }
	    }catch (Exception e) {
			response.setTotalFail(1);
			response.setMessage("Error updating step: " + e.getMessage());
		}
		return response;
	}
	
	@Transactional
	public ResponseDTO updateStep(String orderNo, String empId) {
        
		ResponseDTO response = new ResponseDTO();

		try {
			OrderHead order = orderHeadRepository.findByOrderNo(orderNo);
			if (order == null) {
				response.setTotalSuccess(0);
				response.setMessage("Order not found: " + orderNo);
				return response;
			}
		     
			entityManager.refresh(order);
			 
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

}
