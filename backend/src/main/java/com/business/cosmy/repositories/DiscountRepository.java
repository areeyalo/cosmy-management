package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.DiscountRate;

public interface DiscountRepository  extends JpaRepository<DiscountRate, Integer>{

    List<DiscountRate> findAllByActive(Integer active);
}
