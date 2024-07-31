package com.business.cosmy.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.Company;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.CompanyRepository;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.transaction.Transactional;

@Service
public class CompanyService {

	@Autowired
	CompanyRepository companyRepository;
	
	@Autowired
	DatabaseLogger databaseLogger;
	
	public List<Company> findAll(String empId) {
		List<Company> response = companyRepository.findAll();
		 databaseLogger.log("findAll", "/company/findAll", "{}", 200, response, empId);
        return response;
	}
	
	public Company saveOrUpdate(Company company,String empId) throws CustomException {
	    try {
	        Company existingCompany = companyRepository.findByCompanyCode(company.getCompanyCode());
	        Company response;
	        if (existingCompany != null) {
	            existingCompany.setCompanyName(company.getCompanyName());
	            existingCompany.setCompanyDesc(company.getCompanyDesc());
	            existingCompany.setFlagDel(company.getFlagDel());
	            response = companyRepository.save(existingCompany);
	            databaseLogger.log("updateCompany", "/company/saveOrUpdate", company, 200, response, empId);
	            return response;
	        } else {
	            company.setFlagDel("0");
	            response = companyRepository.save(company);
	            databaseLogger.log("saveCompany", "/company/saveOrUpdate", company, 200, response, empId);
	            return response;
	        }
	    } catch (Exception e) {
	    	databaseLogger.log("saveOrUpdate", "/company/saveOrUpdate", company, 500, e.getMessage(), empId);
	    	throw new CustomException("Error Save Or Update Company");
	    }
	}
	
	   public Company updateFlagDel(Company company,String empId) {
	        Company update = companyRepository.findByCompanyCode(company.getCompanyCode());
	        if (update != null) {
	            update.setFlagDel(company.getFlagDel());
	            Company savedCompany = companyRepository.save(update);
	            databaseLogger.log("updateFlagDel", "/company/updateFlagDel", company, 200, savedCompany, empId);
	            return savedCompany;
	        } else {
	            RuntimeException e = new RuntimeException("Company not found");
	            databaseLogger.log("updateFlagDel", "/company/updateFlagDel", company, 404, e.getMessage(), empId);
	            throw e;
	        }
	    }
    
	   @Transactional
	    public void deleteCompany(String companyCode,String empId) {
	        try {
	            companyRepository.deleteByCompanyCode(companyCode);
	            databaseLogger.log("deleteCompany", "/company/deleteCompany", companyCode, 200, "Deleted successfully", empId);
	        } catch (Exception e) {
	            databaseLogger.log("deleteCompany", "/company/deleteCompany", companyCode, 500, e.getMessage(), empId);
	            throw e;
	        }
	    }
}
