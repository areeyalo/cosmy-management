package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.CupSizes;

import jakarta.transaction.Transactional;

public interface CupSizesRepository extends JpaRepository<CupSizes, Integer>{
	
	List<CupSizes> findAll();
	
	CupSizes findByCupSizeId(Integer cupSizeId);

    List<CupSizes> findByProductId(int intValue);

	@Transactional
	int deleteByCupSizeId(Integer cupSizeId);

	@Transactional
    int deleteByProductId(Integer productId);

}
