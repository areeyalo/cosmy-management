package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.Company;

public interface CompanyRepository extends JpaRepository<Company, Integer>{
	
	List<Company> findAll();
	
	Company findByCompanyCode(String companyCode);

	Company findByCompanyId(Integer companyId);

	void deleteByCompanyCode(String companyCode);

	void deleteByCompanyId(Integer companyId);

	//orig
	List<Company> findByParentCompany(Integer parentCompany);
	
	// //List<Company> findByParentCompany(Integer parentCompany);

	//List<Company> findByParentCompany(Integer companyId);

}
