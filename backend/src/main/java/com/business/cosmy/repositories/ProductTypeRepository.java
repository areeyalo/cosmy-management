package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.ProductType;

public interface ProductTypeRepository extends JpaRepository<ProductType, Integer>{
	
	List<ProductType> findAll();
	
	ProductType findByProductTypeId(Integer productTypeId);

	ProductType findByProductTypeName(String productTypeName);

	void deleteByProductTypeId(Integer productTypeId);

}
