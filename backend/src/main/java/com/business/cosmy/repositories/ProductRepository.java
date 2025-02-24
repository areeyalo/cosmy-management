package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Integer>{
	
	List<Product> findAll();
	
	Product findByProductId(Integer productId);

	Product findByProductName(String productName);

	void deleteByProductId(Integer productId);

}
