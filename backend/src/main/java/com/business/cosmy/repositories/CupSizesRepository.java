package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.CupSizes;

import jakarta.transaction.Transactional;

public interface CupSizesRepository extends JpaRepository<CupSizes, Integer>{
	
	List<CupSizes> findAll();
	
	List<CupSizes> findByProductId(Integer productId);

	@Transactional
	void deleteByProductId(Integer productId);

}
