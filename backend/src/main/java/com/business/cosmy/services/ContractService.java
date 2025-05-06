package com.business.cosmy.services;

import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ContractDTO;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.Contracts;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.CompanyRepository;
import com.business.cosmy.repositories.ContractRepository;
import com.business.cosmy.repositories.jdbc.ContractRepositoryJdbc;
import com.business.cosmy.repositories.jdbc.OrderRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.transaction.Transactional;

@Service
public class ContractService {

	@Autowired
	ContractRepository contractRepository;
	
	@Autowired
	CompanyRepository companyRepository;
	
	@Autowired
	ContractRepositoryJdbc contractRepositoryJdbc;
	
	@Autowired
	OrderRepositoryJdbc orderRepositoryJdbc;
	
	@Autowired
	DatabaseLogger databaseLogger;
	
    public List<ContractDTO> findAll() {
        List<Contracts> contractList = contractRepository.findByActive(1);
        return contractList.stream().map(con -> {
            Company company = companyRepository.findByCompanyId(con.getCompanyId());
            ContractDTO contractDTO = new ContractDTO();
            contractDTO.setContractId(con.getContractId());
            contractDTO.setCompanyId(con.getCompanyId());
            contractDTO.setContractStart(con.getContractStart());
            contractDTO.setContractEnd(con.getContractEnd());
            contractDTO.setActive(con.getActive());
            contractDTO.setLastChangedOn(con.getLastChangedOn());
            contractDTO.setLastChangedBy(con.getLastChangedBy());
            contractDTO.setPostponeFlag(con.getPostponeFlag());
            contractDTO.setCompany(company);
            return contractDTO;
        }).collect(Collectors.toList());
    }
    
	public Page<ContractDTO> findAll(Integer pageNo, Integer pageSize, String sortBy, Integer companyId) {
	    Sort sort = Sort.by(Sort.Direction.ASC, sortBy != null ? sortBy : "companyId");
	    Pageable paging = PageRequest.of(pageNo, pageSize, sort);

	    Page<Contracts> contractList = contractRepositoryJdbc.findAll(paging, companyId);

	    List<Integer> companyIds = contractList.stream().map(Contracts::getCompanyId).distinct().collect(Collectors.toList());
	    Map<Integer, Company> companyMap = companyRepository.findAllById(companyIds).stream()
	            .collect(Collectors.toMap(Company::getCompanyId, company -> company));

	    Page<ContractDTO> contractDTOPage = contractList.map(con -> {
	        ContractDTO contractDTO = new ContractDTO();
	        contractDTO.setContractId(con.getContractId());
	        contractDTO.setCompanyId(con.getCompanyId());
	        contractDTO.setContractStart(con.getContractStart());
	        contractDTO.setContractEnd(con.getContractEnd());
	        contractDTO.setActive(con.getActive());
	        contractDTO.setLastChangedOn(con.getLastChangedOn());
	        contractDTO.setLastChangedBy(con.getLastChangedBy());
	        contractDTO.setPostponeFlag(con.getPostponeFlag());
	        contractDTO.setCompany(companyMap.get(con.getCompanyId())); 
	        return contractDTO;
	    });

	    return contractDTOPage;
	}
	
	
	public Contracts saveOrUpdate(Contracts contracts, String empId) throws CustomException {
	    Contracts response;
	    try {
	        // Check if contractId is null for save or update
	        if (contracts.getContractId() == null) {
	            // Handle save
	            int total = contractRepositoryJdbc.findTotalContract(
	                contracts.getCompanyId(), 
	                contracts.getContractStart(), 
	                contracts.getContractEnd()
	            );
	            
	            if (total == 0) {
	                contracts.setActive(1);
	                contracts.setPostponeFlag(0);
	                response = contractRepository.save(contracts);
	                databaseLogger.log("Save Contract", "/contracts/save", contracts, 200, response, empId);
	            } else {
	                throw new CustomException("No contracts found in the given period.");
	            }
	        } else {
	            // Handle update 
	            Contracts existingContract = contractRepository.findByContractId(contracts.getContractId());
	            
	            if (existingContract != null) {
	                int total = contractRepositoryJdbc.findTotalContract(
	                    contracts.getCompanyId(), 
	                    contracts.getContractStart(), 
	                    contracts.getContractEnd()
	                );
	                
	                if (total == 0) {
	                    existingContract.setContractStart(contracts.getContractStart());
	                    existingContract.setContractEnd(contracts.getContractEnd());
	                    existingContract.setPostponeFlag(existingContract.getPostponeFlag() + 1);
	                    existingContract.setLastChangedOn(contracts.getLastChangedOn());
	                    existingContract.setLastChangedBy(empId);
	                    response = contractRepository.save(existingContract);
	                    databaseLogger.log("Update Contract", "/contracts/saveOrUpdate", contracts, 200, response, empId);
	                } else {
	                    throw new CustomException("No contracts found in the given period.");
	                }
	            } else {
	                throw new CustomException("Contract with the given ID does not exist.");
	            }
	        }
	    } catch (CustomException ce) {
	        databaseLogger.log("Save Contract", "/contracts/saveOrUpdate", contracts, 400, ce.getMessage(), empId);
	        throw ce; 
	    } catch (Exception e) {
	        databaseLogger.log("Save Contract", "/contracts/saveOrUpdate", contracts, 500, e.getMessage(), empId);
	        throw new CustomException("Error saving contract: " + e.getMessage());
	    }
	    return response;
	}
	
	public Contracts updateActive(Contracts contracts,String empId) {
		Contracts update = contractRepository.findByContractId(contracts.getContractId());
	    if (update != null) {
	        update.setActive(contracts.getActive());
	        Contracts savedContract = contractRepository.save(update);
	        databaseLogger.log("Update FlagDel", "/contract/updateFlagDel", contracts, 200, savedContract, empId);
	    return savedContract;
	    } else {
	     RuntimeException e = new RuntimeException("Contract not found");
	    databaseLogger.log("Update FlagDel", "/contract/updateFlagDel", contracts, 404, e.getMessage(), empId);
	    throw e;
	    }
	}
   
	@Transactional
	public void deleteContracts(int contractId, String empId) {
	  try {
		  contractRepository.deleteByContractId(contractId);
	      databaseLogger.log("Delete Contract", "/contract/deleteContract", contractId, 200, "Deleted successfully", empId);
	      } catch (Exception e) {
	      databaseLogger.log("Delete Contract", "/contract/deleteContract", contractId, 500, e.getMessage(), empId);
	  throw e;
	      }
	}
	
	public int findTotalContract(Integer companyId, String contractStart, String contractEnd) {
		return contractRepositoryJdbc.findTotalContract(companyId, contractStart, contractEnd);
	}
	
	public ResponseDTO checkContractInDate(String orderNo, String date) {
		ResponseDTO response = new ResponseDTO();

        try {
    		int contractId = orderRepositoryJdbc.findContractId(orderNo);
            Contracts contract = contractRepository.findValidContract(contractId, date);

            if (contract != null) {
                response.setMessage("Contract is valid within the given date.");
                response.setTotalSuccess(1);
                response.setTotalFail(0);
            } else {
                response.setMessage("No valid contract found for the given date.");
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
