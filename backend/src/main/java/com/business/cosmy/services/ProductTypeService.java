package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ProductTypeResponse;
import com.business.cosmy.entity.ProductType;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.ProductTypeRepository;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.transaction.Transactional;

@Service
public class ProductTypeService {

	@Autowired
	ProductTypeRepository productTypeRepository;

	@Autowired
	DatabaseLogger databaseLogger;

	public List<ProductTypeResponse> findAll() {
		List<ProductTypeResponse> arrayProductType = new ArrayList<>();
		List<ProductType> listData = productTypeRepository.findAll();
		for (ProductType data : listData) {
			if (data.getProductTypeName() == null) {
				ProductTypeResponse response = new ProductTypeResponse();
				response.setProductTypeId(data.getProductTypeId());
				response.setProductTypeName(data.getProductTypeName());
				response.setProductTypeDesc(data.getProductTypeDesc());
				response.setSort(data.getSort());
				response.setFlagDel(data.getFlagDel());
				arrayProductType.add(response);
			}
		}
		return arrayProductType;
	}

	public List<ProductType> findAllProductType() {
		return productTypeRepository.findAll();
	}

	public ProductType saveOrUpdate(ProductType productType, String empId) throws CustomException {
		try {
			ProductType existingProductType = productTypeRepository
					.findByProductTypeName(productType.getProductTypeName());
			ProductType response;
			if (existingProductType != null) {
				existingProductType.setProductTypeName(productType.getProductTypeName());
				existingProductType.setFlagDel(productType.getFlagDel());
				response = productTypeRepository.save(existingProductType);
				databaseLogger.log("updateProductType", "/producttype/saveOrUpdate", productType, 200, response, empId);
				return response;
			} else {
				productType.setFlagDel("0");
				response = productTypeRepository.save(productType);
				databaseLogger.log("saveProductType", "/producttype/saveOrUpdate", productType, 200, response, empId);
				return response;
			}
		} catch (Exception e) {
			databaseLogger.log("saveOrUpdate", "/producttype/saveOrUpdate", productType, 500, e.getMessage(), empId);
			throw new CustomException("Error Save Or Update Product Type");
		}
	}

	public ProductType updateFlagDel(ProductType productType, String empId) {
		ProductType update = productTypeRepository.findByProductTypeId(productType.getProductTypeId());
		if (update != null) {
			update.setFlagDel(productType.getFlagDel());
			ProductType savedProductType = productTypeRepository.save(update);
			databaseLogger.log("updateFlagDel", "/producttype/updateFlagDel", productType, 200, savedProductType,
					empId);
			return savedProductType;
		} else {
			RuntimeException e = new RuntimeException("Product not found");
			databaseLogger.log("updateFlagDel", "/product/updateFlagDel", productType, 404, e.getMessage(), empId);
			throw e;
		}
	}

	@Transactional
	public void deleteProductType(Integer productTypeId, String empId) {
		try {
			productTypeRepository.deleteByProductTypeId(productTypeId);
			databaseLogger.log("deleteProductType", "/producttype/deleteProductType", productTypeId, 200,
					"Deleted successfully",
					empId);
		} catch (Exception e) {
			databaseLogger.log("deleteProductType", "/producttype/deleteProductType", productTypeId, 500,
					e.getMessage(), empId);
			throw e;
		}
	}
}
