package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import com.business.cosmy.entity.Company;

public interface CompanyRepository extends JpaRepository<Company, Integer> {

	List<Company> findAll();

	Company findByCompanyCode(String companyCode);

	Company findByCompanyId(Integer companyId);

	void deleteByCompanyCode(String companyCode);

	List<Company> findByParentCompany(Integer parentCompany);

	@Transactional
	@Modifying
	@Query("DELETE FROM Company c WHERE c.parentCompany = :parentCompanyId")
	void deleteByParentCompany(Integer parentCompanyId);

	void deleteByCompanyId(Integer companyId);
}