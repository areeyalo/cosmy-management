package com.business.cosmy.services;

import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ProductTypeResponse;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.entity.DiscountRate;
import com.business.cosmy.entity.OrderHead;
import com.business.cosmy.entity.TotalOrderDiscounted;
import com.business.cosmy.repositories.OrderHeadRepository;
import com.business.cosmy.repositories.TotalOrderDiscountedRepository;
import com.business.cosmy.repositories.jdbc.CalculateDiscountRepositoryJdbc;
import com.business.cosmy.repositories.jdbc.OrderRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

@Service
public class CalculateDiscountService {

	@Autowired
	CalculateDiscountRepositoryJdbc calRepository;

	@Autowired
	OrderRepositoryJdbc orderRepositoryJdbc;

	@Autowired
	TotalOrderDiscountedRepository totalOrderDiscountedRepository;

	@Autowired
	DatabaseLogger databaseLogger;

	@Autowired
	StepService stepService;

	@Autowired
	OrderHeadRepository orderHeadRepository;

	public ResponseDTO testRunCalculateDiscountRate(String orderNo, String userId) {

		ResponseDTO response = new ResponseDTO();
		try {
			// Clear Temp Data
			clearTempData(orderNo);

			calRepository.insertDRateToTemp(orderNo, userId);

			int contractId = orderRepositoryJdbc.findContractId(orderNo);

			if (contractId > 0) {

				List<TotalOrderDiscounted> totOrderDisc = totalOrderDiscountedRepository.findByContractId(contractId);
				if (totOrderDisc.size() > 0) {
					calRepository.insertTotalDiscountToTemp(contractId, userId);

				}
			} else {
				response.setMessage("The contract has expired. Or No The contract");
				response.setTotalSuccess(0);
				response.setTotalFail(1);
			}

			int totalTestRun = calRepository.testRunCalDiscountRate(contractId, orderNo, userId);

		} catch (DataAccessException e) {

			System.out.println("Database access error: " + e.getMessage());

		} catch (Exception e) {

			System.out.println("An error occurred: " + e.getMessage());

		}

		return response;
	}
	
	public ResponseDTO testRunCalculateDiscountRateNotype(String orderNo, String userId) {

		ResponseDTO response = new ResponseDTO();
		try {
			// Clear Temp Data
			clearTempData(orderNo);

			calRepository.insertDRateToTemp(orderNo, userId);

			int contractId = orderRepositoryJdbc.findContractId(orderNo);

			if (contractId > 0) {

				List<TotalOrderDiscounted> totOrderDisc = totalOrderDiscountedRepository.findByContractId(contractId);
				if (totOrderDisc.size() > 0) {
					calRepository.insertTotalDiscountToTemp(contractId, userId);

				}
			} else {
				response.setMessage("The contract has expired. Or No The contract");
				response.setTotalSuccess(0);
				response.setTotalFail(1);
			}

			int totalTestRun = calRepository.testRunCalDiscountRateNotype(contractId, orderNo, userId);

		} catch (DataAccessException e) {

			System.out.println("Database access error: " + e.getMessage());

		} catch (Exception e) {

			System.out.println("An error occurred: " + e.getMessage());

		}

		return response;
	}

	public ResponseDTO clearTempData(String orderNo) {
		ResponseDTO response = new ResponseDTO();

		try {
			int contractId = orderRepositoryJdbc.findContractId(orderNo);

			calRepository.deleteTempDRate(orderNo);
			calRepository.deleteTempTotalDiscount(contractId);

			response.setTotalSuccess(1);
			response.setMessage("Clear Temp Data Order : " + orderNo);

		} catch (DataAccessException e) {
			response.setTotalFail(1);
			response.setMessage(e.getMessage());
			System.out.println("Database access error: " + e.getMessage());

		} catch (Exception e) {
			response.setTotalFail(1);
			response.setMessage(e.getMessage());
			System.out.println("An error occurred: " + e.getMessage());

		}

		return response;
	}

	public ResponseDTO updateCalDiscountRate(String orderNo, String userId) {
		ResponseDTO response = new ResponseDTO();
		try {
			OrderHead checkStatus = orderHeadRepository.findByOrderNo(orderNo);
			OrderHead orderHead = checkStatus;
			if (checkStatus == null || checkStatus.getStepId() != 22) {
				response.setMessage("Step is not Check Stock!");
				response.setTotalFail(1);
				return response;
			}

			int updateOrder = calRepository.updateCalDiscountRate(orderNo);
			if (updateOrder > 0) {
				int updateTotalOrder = calRepository.updateCalTotalOrder();
				if (updateTotalOrder > 0) {
					response.setTotalSuccess(1);
					response.setMessage("Update DiscountRate Success : " + orderNo);

					int updateStep = orderHeadRepository.updateStepCalDisByOrderNo(orderNo, userId);
					if (updateStep > 0) {
						orderHead.setStepId(24);
						orderHead.setUpdateDateCalDisRate(new Date());
						orderHead.setUpdateByCalDisRate(userId);

					OrderHead updatedOrderHead = orderHeadRepository.save(orderHead);
						if (updatedOrderHead == null) {
							response.setMessage("Discount Rate update failed");
							response.setTotalFail(1);
							return response;
						}
						if (response.getTotalSuccess() == 1) {

							stepService.updateStep(updatedOrderHead, orderNo, userId);
							response.setMessage("Update Step DiscountRate Success : " + orderNo);
						}
					} else {
						response.setTotalFail(1);
						response.setMessage("Update Step Discount Fail! : " + orderNo);
					}
				} else {
					response.setTotalFail(1);
					response.setMessage("Update Total Discount Fail! : " + orderNo);
				}
			} else {
				response.setTotalFail(1);
				response.setMessage("Update DiscountRate Fail! : " + orderNo);
			}

		} catch (DataAccessException e) {

			System.out.println("Database access error: " + e.getMessage());
			databaseLogger.log("Update Discount", "/order/update discount", orderNo, 500, e.getMessage(), userId);
		} catch (Exception e) {

			System.out.println("An error occurred: " + e.getMessage());
			databaseLogger.log("Update Discount", "/order/update discount", orderNo, 500, e.getMessage(), userId);
		}
		databaseLogger.log("Update Discount", "/order/Canceldiscount", orderNo, 200, response, userId);
		return response;
	}

	public ProductTypeResponse checkTypeProductOrder(String orderNo) {
		return calRepository.checkTypeProduct(orderNo);
	}
}
