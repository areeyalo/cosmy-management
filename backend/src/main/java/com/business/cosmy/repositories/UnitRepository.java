package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.Unit;

public interface UnitRepository extends JpaRepository<Unit, Integer>{
	
	List<Unit> findAll();

	Unit findByUnitId(Integer unitId);

	Unit findByUnitNameAndUnitSign(String unitName, String unitSign);
}
