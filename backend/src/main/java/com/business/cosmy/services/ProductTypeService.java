package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ProductTypeResponse;
import com.business.cosmy.entity.ProductType;
import com.business.cosmy.repositories.ProductTypeRepository;

@Service
public class ProductTypeService {

	@Autowired
	private ProductTypeRepository productTypeRepository;

	public List<ProductType> findAllProductType() {
		return productTypeRepository.findAll();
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

}
