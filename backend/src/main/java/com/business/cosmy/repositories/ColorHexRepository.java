package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.ColorHex;

public interface ColorHexRepository extends JpaRepository<ColorHex, Integer>{
	
	List<ColorHex> findAll();
	
	ColorHex findByColorId(Integer colorId);

	ColorHex findByColorCodeHex(String colorCodeHex);

	void deleteByColorId(Integer colorId);

}
