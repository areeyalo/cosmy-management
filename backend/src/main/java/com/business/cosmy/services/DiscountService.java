package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ContractDTO;
import com.business.cosmy.dto.ContractResponse;
import com.business.cosmy.dto.DiscountRateDTO;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.Contracts;
import com.business.cosmy.entity.DiscountRate;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.CompanyRepository;
import com.business.cosmy.repositories.ContractRepository;
import com.business.cosmy.repositories.DiscountRepository;
import com.business.cosmy.repositories.jdbc.CalculateDiscountRepositoryJdbc;
import com.business.cosmy.repositories.jdbc.OrderRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.transaction.Transactional;

@Service
public class DiscountService {

    @Autowired
    DiscountRepository discountRepository;
    
    @Autowired
    ContractRepository contractRepository;
    
    @Autowired
    CompanyRepository companyRepository;
    
	@Autowired
	DatabaseLogger databaseLogger;
	
	@Autowired
	OrderRepositoryJdbc orderRepositoryJdbc;
	
	@Autowired
	CalculateDiscountRepositoryJdbc calculateDiscountRepositoryJdbc;
    
    public List<ContractResponse> findByContract() {
        List<Contracts> contracts = contractRepository.findAll();
        return contracts.stream().map(contract -> {
            // Mapping Contracts
            ContractResponse contractDTO = new ContractResponse();
            contractDTO.setContractId(contract.getContractId());
            contractDTO.setCompanyId(contract.getCompanyId());
            contractDTO.setContractStart(contract.getContractStart());
            contractDTO.setContractEnd(contract.getContractEnd());
            contractDTO.setActive(contract.getActive());
            contractDTO.setLastChangedOn(contract.getLastChangedOn());
            contractDTO.setLastChangedBy(contract.getLastChangedBy());
            contractDTO.setPostponeFlag(contract.getPostponeFlag());

            // Fetch and map Company
            Company company = companyRepository.findByCompanyId(contract.getCompanyId());
            if (company != null) {
                contractDTO.setCompany(company);
            }
            
            // Find total rate
            ContractResponse totalRate = calculateDiscountRepositoryJdbc.findTotalDiscount(contract.getContractId());
            contractDTO.setTotalQty(totalRate.getTotalQty());
            contractDTO.setTotalPerRate(totalRate.getTotalPerRate());
                        
            // Fetch and map DiscountRate fields
            List<DiscountRate> discountRateList = discountRepository.findAllByContractId(contract.getContractId());
            if (discountRateList != null) {
                List<DiscountRateDTO> discountRateDTOs = discountRateList.stream().map(discount -> {
                    DiscountRateDTO discountRateDTO = new DiscountRateDTO();
                    discountRateDTO.setDiscId(discount.getDiscId());
                    discountRateDTO.setLotNo(discount.getLotNo());
                    discountRateDTO.setDiscSeqId(discount.getDiscSeqId());
                    discountRateDTO.setDiscSeqCycle(discount.getDiscSeqCycle());
                    discountRateDTO.setContractId(discount.getContractId());
                    discountRateDTO.setDiscMinItem(discount.getDiscMinItem());
                    discountRateDTO.setDiscMaxItem(discount.getDiscMaxItem());
                    discountRateDTO.setDiscPerRate(discount.getDiscPerRate());
                    discountRateDTO.setActive(discount.getActive());
                    return discountRateDTO;
                }).collect(Collectors.toList());

                contractDTO.setDiscountRate(discountRateDTOs);
            } else {
                contractDTO.setDiscountRate(Collections.emptyList());
            }

            return contractDTO;
        }).collect(Collectors.toList());
    }
    
    public List<DiscountRate> saveOrUpdate(List<DiscountRate> discountRates, String empId) throws CustomException {
        List<DiscountRate> responses = new ArrayList<>();

        try {
            for (DiscountRate discount : discountRates) {
                DiscountRate existingDiscount = discountRepository.findByDiscId(discount.getDiscId());
                DiscountRate response;

                if (existingDiscount != null) {
                    // Update the existing discount rate
                    existingDiscount.setDiscMinItem(discount.getDiscMinItem());
                    existingDiscount.setDiscMaxItem(discount.getDiscMaxItem());
                    existingDiscount.setDiscPerRate(discount.getDiscPerRate());
                    response = discountRepository.save(existingDiscount);
                    databaseLogger.log("updateDiscountRate", "/discountRate/saveOrUpdate", existingDiscount, 200, response, empId);
                } else {
                    // Save the new discount rate
                    discount.setActive(1);
                    response = discountRepository.save(discount);
                    databaseLogger.log("saveDiscountRate", "/discountRate/saveOrUpdate", discount, 200, response, empId);
                }

                responses.add(response);
            }
        } catch (Exception e) {
            databaseLogger.log("saveOrUpdateDiscountRate", "/discountRate/saveOrUpdate", null, 500, e.getMessage(), empId);
            throw new CustomException("Error Save Or Update Discount Rate");
        }

        return responses;
    }
	
    
	public DiscountRate updateActive(DiscountRate discountRate,String empId) {
		DiscountRate update = discountRepository.findByDiscId(discountRate.getDiscId());
	    if (update != null) {
	        update.setActive(discountRate.getActive());
	        DiscountRate savedDiscountRate = discountRepository.save(update);
	        databaseLogger.log("Update FlagDel", "/discountRate/updateFlagDel", discountRate, 200, savedDiscountRate, empId);
	    return savedDiscountRate;
	    } else {
	     RuntimeException e = new RuntimeException("DiscountRate not found");
	    databaseLogger.log("Update FlagDel", "/discountRate/updateFlagDel", discountRate, 404, e.getMessage(), empId);
	    throw e;
	    }
	}
	
	@Transactional
	public void deleteDiscountRate(Integer discId, String empId) {
	  try {
		  discountRepository.deleteByDiscId(discId);
	      databaseLogger.log("Delete DiscountRate", "/discountRate/deleteDiscountRate", discId, 200, "Deleted successfully", empId);
	      } catch (Exception e) {
	      databaseLogger.log("Delete DiscountRate", "/discountRate/deleteDiscountRate", discId, 500, e.getMessage(), empId);
	  throw e;
	      }
	}
	
	public List<DiscountRate> findByContractId(Integer contractId) {
		return discountRepository.findAllByContractId(contractId);
	}

	public ResponseDTO checkTotalDiscountRate(String orderNo) {
		ResponseDTO response = new ResponseDTO();
		boolean check;
        try {
    		int contractId = orderRepositoryJdbc.findContractId(orderNo);
    		check = calculateDiscountRepositoryJdbc.checkTotalItemAndItemDiscount(contractId);
            if (check != true) {
                response.setMessage("Total Item is not complete.");
                response.setTotalSuccess(1);
                response.setTotalFail(0);
            } else {
                response.setMessage("Total Item is complete.");
                response.setTotalSuccess(0);
                response.setTotalFail(1);
            }
        } catch (Exception e) {
            response.setMessage("Error occurred: " + e.getMessage());
            response.setTotalSuccess(0);
            response.setTotalFail(1);
        }

        return response;
	}

}
