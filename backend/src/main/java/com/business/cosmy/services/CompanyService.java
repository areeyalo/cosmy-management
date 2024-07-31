package com.business.cosmy.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.Company;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.CompanyRepository;

import jakarta.transaction.Transactional;

@Service
public class CompanyService {

	@Autowired
	CompanyRepository companyRepository;
	
	public List<Company> findAll() {
		return companyRepository.findAll();
	}
	
	public Company saveOrUpdate(Company company) throws CustomException {
	    try {
	        Company existingCompany = companyRepository.findByCompanyCode(company.getCompanyCode());
	        
	        if (existingCompany != null) {
	            existingCompany.setCompanyName(company.getCompanyName());
	            existingCompany.setCompanyDesc(company.getCompanyDesc());
	            existingCompany.setFlagDel(company.getFlagDel());
	            return companyRepository.save(existingCompany);
	        } else {
	            company.setFlagDel("0");
	            return companyRepository.save(company);
	        }
	    } catch (Exception e) {
	    	throw new CustomException("Error Save Or Update Company");
	    }
	}
	
    public Company updateFlagDel(Company company) {
    	Company update = companyRepository.findByCompanyCode(company.getCompanyCode());
        if (update != null) {
            update.setFlagDel(company.getFlagDel());
            return companyRepository.save(update);
        } else {
            throw new RuntimeException("Company not found");
        }
    }
    
    @Transactional
    public void deleteCompany(String companyCode) {
    	companyRepository.deleteByCompanyCode(companyCode);
    }
}
