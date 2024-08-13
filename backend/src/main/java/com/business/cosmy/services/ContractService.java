package com.business.cosmy.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ContractDTO;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.Contracts;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.CompanyRepository;
import com.business.cosmy.repositories.ContractRepository;
import com.business.cosmy.repositories.jdbc.ContractRepositoryJdbc;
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
	DatabaseLogger databaseLogger;
	
	public List<ContractDTO> findAll() {
        List<Contracts> contractList = contractRepository.findAll();
        return contractList.stream().map(con -> {
            Company company = companyRepository.findByCompanyCode(con.getCompanyCode());
            ContractDTO contractDTO = new ContractDTO();
            contractDTO.setContractId(con.getContractId());
            contractDTO.setCompanyCode(con.getCompanyCode());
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
	
	public Contracts saveOrUpdate(Contracts contracts, String empId) throws CustomException {
	    Contracts response;
	    try {
	        // Check if contractId is null for save or update
	        if (contracts.getContractId() == null) {
	            // Handle save
	            int total = contractRepositoryJdbc.findTotalContract(
	                contracts.getCompanyCode(), 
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
	                    contracts.getCompanyCode(), 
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
	
	public int findTotalContract(String companyCode, String contractStart, String contractEnd) {
		return contractRepositoryJdbc.findTotalContract(companyCode, contractStart, contractEnd);
	}
}
