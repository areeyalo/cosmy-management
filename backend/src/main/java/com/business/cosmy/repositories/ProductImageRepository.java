package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.ProductImage;

public interface ProductImageRepository extends JpaRepository<ProductImage, Integer>{
	
	List<ProductImage> findAll();
	
	ProductImage findByImageId(Long imageId);

	List<ProductImage> findByProductId(Integer productId);

	int deleteByImageId(Integer ImageId);

    int deleteByProductId(Integer productId);

  

}
