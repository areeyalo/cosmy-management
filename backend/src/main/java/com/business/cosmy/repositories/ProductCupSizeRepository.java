package com.business.cosmy.repositories;

import java.math.BigInteger;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.ProductCupSize;

public interface ProductCupSizeRepository extends JpaRepository<ProductCupSize, BigInteger> {

     ProductCupSize findByProductIdAndCupAndSize(Integer productId, String cup, String size);
}
