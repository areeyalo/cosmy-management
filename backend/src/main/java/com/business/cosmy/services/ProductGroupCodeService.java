package com.business.cosmy.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.ProductGroupCode;
import com.business.cosmy.repositories.ProductGroupCodeRepository;
import com.business.cosmy.utils.DatabaseLogger;

@Service
public class ProductGroupCodeService {

	@Autowired
	ProductGroupCodeRepository productGroupCodeRepository;

	@Autowired
	DatabaseLogger databaseLogger;

	public ProductGroupCode findAllByProdgrpCode(String prodgrpCode) {
		return productGroupCodeRepository.findByProdgrpCode(prodgrpCode);
	}

	public ProductGroupCode saveOrUpdate(ProductGroupCode newProdGrp) {
		return productGroupCodeRepository.save(newProdGrp);
	}
}
