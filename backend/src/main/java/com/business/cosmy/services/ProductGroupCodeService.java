package com.business.cosmy.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.ProductGroupCode;
import com.business.cosmy.repositories.ProductGroupCodeRepository;
import com.business.cosmy.repositories.jdbc.ProductGroupCodeRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

@Service
public class ProductGroupCodeService {

	@Autowired
	ProductGroupCodeRepository productGroupCodeRepository;

	@Autowired
	ProductGroupCodeRepositoryJdbc productGroupCodeRepositoryJdbc;

	@Autowired
	DatabaseLogger databaseLogger;

	public ProductGroupCode findAllByProdgrpCode(String prodgrpCode) {
		return productGroupCodeRepository.findByProdgrpCode(prodgrpCode);
	}

	public List<ProductGroupCode> findAllBybusName(String busName) {
		return productGroupCodeRepository.findByBusName(busName);
	}

	public ProductGroupCode saveOrUpdate(ProductGroupCode newProdGrp) {
		return productGroupCodeRepository.save(newProdGrp);
	}

	public List<ProductGroupCode> findAll() {
		return productGroupCodeRepository.findAll(Sort.by("prodgrpCode"));
	}

	public int updateProductCodeByBusiness(String busName, Integer productTypeId, String whereProductCode) {
		return productGroupCodeRepositoryJdbc.updateProductCodeByBusiness(busName, productTypeId, whereProductCode);
	}

	public int clearProductCodeByBusiness(String busName) {
		return productGroupCodeRepositoryJdbc.clearProductCodeByBusiness(busName);
	}
}
