package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ProductTypeResponse;
import com.business.cosmy.entity.ProductType;
import com.business.cosmy.repositories.ProductTypeRepository;
import com.business.cosmy.repositories.jdbc.ProductTypeRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

@Service
public class ProductTypeService {

	@Autowired
	private ProductTypeRepository productTypeRepository;

	@Autowired
	private ProductTypeRepositoryJdbc productTypeRepositoryJdbc;

	@Autowired
	DatabaseLogger databaseLogger;

	public List<ProductType> findAllProductType() {
		return productTypeRepository.findAll();
	}

	public List<ProductType> findAllActiveProductType() {
		return productTypeRepositoryJdbc.findAllActive();
	}

	public ProductType findByProductTypeId(Integer productTypeId) {
		return productTypeRepository.findByProductTypeId(productTypeId);
	}

	public List<ProductTypeResponse> findAll() {

		List<ProductTypeResponse> arrayProductType = new ArrayList<>();
		List<ProductType> listData = productTypeRepository.findAll();
		for (ProductType data : listData) {

			ProductTypeResponse response = new ProductTypeResponse();
			response.setProductTypeId(data.getProductTypeId());
			response.setProductTypeName(data.getProductTypeName());
			response.setProductTypeDesc(data.getProductTypeDesc());
			response.setSort(data.getSort());
			response.setFlagDel(data.getFlagDel());
			response.setISCalDSICOUNTRATE(data.getISCalDSICOUNTRATE());

			arrayProductType.add(response);

		}
		return arrayProductType;
	}

	public ProductType updateFlagDel(ProductType productType, String empId) {
		ProductType update = productTypeRepository.findByProductTypeId(productType.getProductTypeId());
		if (update != null) {
			update.setFlagDel(productType.getFlagDel());
			ProductType savedProductType = productTypeRepository.save(update);
			databaseLogger.log("updateFlagDel", "/productType/updateFlagDel", productType, 200, savedProductType,
					empId);
			return savedProductType;
		} else {
			RuntimeException e = new RuntimeException("Product not found");
			databaseLogger.log("updateFlagDel", "/productType/updateFlagDel", productType, 404, e.getMessage(), empId);
			throw e;
		}
	}

	public ProductType updateIsCalDiscountRate(ProductType productType, String empId) {
		ProductType update = productTypeRepository.findByProductTypeId(productType.getProductTypeId());
		if (update != null) {
			update.setISCalDSICOUNTRATE(productType.getISCalDSICOUNTRATE());
			ProductType savedProductType = productTypeRepository.save(update);
			databaseLogger.log("updateIsCalDiscountRate", "/productType/updateIsCalDiscountRate", productType, 200,
					savedProductType,
					empId);
			return savedProductType;
		} else {
			RuntimeException e = new RuntimeException("Product not found");
			databaseLogger.log("updateIsCalDiscountRate", "/productType/updateIsCalDiscountRate", productType, 404,
					e.getMessage(), empId);
			throw e;
		}
	}

}
