package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.Company;

public interface CompanyRepository extends JpaRepository<Company, Integer>{
	
	List<Company> findAll();
	
	Company findByCompanyCode(String companyCode);

	void deleteByCompanyCode(String companyCode);
	
	List<Company> findByParentCompany(String parentCompany);
	
	Company findByCompanyId(Integer companyId);

}
