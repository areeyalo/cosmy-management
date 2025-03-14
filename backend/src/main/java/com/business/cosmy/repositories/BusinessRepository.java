package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.Business;

public interface BusinessRepository extends JpaRepository<Business, Integer> {

	List<Business> findAll();

	Business findByBusId(Integer busId);

	Business findByBusName(String busName);

	void deleteByBusId(Integer busId);

	List<Business> findByFlagDel(Boolean flagDel);

}
