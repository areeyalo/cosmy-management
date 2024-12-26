package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ColorHexDTO;
import com.business.cosmy.dto.ColorHexResponse;
import com.business.cosmy.dto.ProductTypeResponse;
import com.business.cosmy.entity.ColorHex;
import com.business.cosmy.entity.ProductType;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.ColorHexRepository;
import com.business.cosmy.repositories.jdbc.ColorHexRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.transaction.Transactional;

@Service
public class ColorHexService {

	@Autowired
	ColorHexRepository colorHexRepository;

	@Autowired
	ColorHexRepositoryJdbc colorHexRepositoryJdbc;

	@Autowired
	DatabaseLogger databaseLogger;

	public Page<ColorHexDTO> findAll(Integer pageNo, Integer pageSize, String sortBy, String search) {
		Sort sort = Sort.by(Sort.Direction.ASC, "colorId");
		Pageable paging = PageRequest.of(pageNo, pageSize, sort);
		return colorHexRepositoryJdbc.findAll(paging, search);
	}

	public List<ColorHexResponse> findAll() {
		List<ColorHexResponse> arrayColorHex = new ArrayList<>();
		List<ColorHex> listData = colorHexRepository.findAll();
		for (ColorHex data : listData) {
			if (data.getColorId() != null) {
				ColorHexResponse response = new ColorHexResponse();
				response.setColorGroup(data.getColorGroup());
				response.setColorNameTh(data.getColorNameTh());
				response.setColorNameEn(data.getColorNameEn());
				response.setColorCode(data.getColorCode());
				response.setColorCodeHex(data.getColorCodeHex());
				response.setIsIso(data.getIsIso());
				response.setFlagDel(data.getFlagDel());
				arrayColorHex.add(response);
			}
		}
		return arrayColorHex;
	}

	public ColorHex saveOrUpdate(ColorHex colorHex, String empId) throws CustomException {
		try {
			ColorHex existingColorHex = colorHexRepository.findByColorCodeHex(colorHex.getColorCodeHex());
			ColorHex response;
			if (existingColorHex != null) {
				existingColorHex.setColorGroup(colorHex.getColorGroup());
				existingColorHex.setColorNameTh(colorHex.getColorNameTh());
				existingColorHex.setColorNameEn(colorHex.getColorNameEn());
				existingColorHex.setColorCode(colorHex.getColorCode());
				existingColorHex.setColorCodeHex(colorHex.getColorCodeHex());
				existingColorHex.setIsIso(colorHex.getIsIso());
				existingColorHex.setFlagDel(colorHex.getFlagDel());
				response = colorHexRepository.save(existingColorHex);
				databaseLogger.log("updateColorHex", "/colorhex/saveOrUpdate", colorHex, 200, response, empId);
				return response;
			} else {
				colorHex.setFlagDel("0");
				response = colorHexRepository.save(colorHex);
				databaseLogger.log("saveColorhex", "/colorhex/saveOrUpdate", colorHex, 200, response, empId);
				return response;
			}
		} catch (Exception e) {
			databaseLogger.log("saveOrUpdate", "/colorhex/saveOrUpdate", colorHex, 500, e.getMessage(), empId);
			throw new CustomException("Error Save Or Update ColorHex");
		}
	}

	public ColorHex updateFlagDel(ColorHex colorHex, String empId) {
		ColorHex update = colorHexRepository.findByColorId(colorHex.getColorId());
		if (update != null) {
			update.setFlagDel(colorHex.getFlagDel());
			ColorHex savedColorHex = colorHexRepository.save(update);
			databaseLogger.log("updateFlagDel", "/colorhex/updateFlagDel", colorHex, 200, savedColorHex, empId);
			return savedColorHex;
		} else {
			RuntimeException e = new RuntimeException("ColorHex not found");
			databaseLogger.log("updateFlagDel", "/colorhex/updateFlagDel", colorHex, 404, e.getMessage(), empId);
			throw e;
		}
	}

	@Transactional
	public void deleteColorHex(Integer colorId, String empId) {
		try {
			colorHexRepository.deleteByColorId(colorId);
			databaseLogger.log("deleteColorHex", "/colorhex/deleteColorHex", colorId, 200, "Deleted successfully",
					empId);
		} catch (Exception e) {
			databaseLogger.log("deleteColorHex", "/colorhex/deleteColorHex", colorId, 500, e.getMessage(), empId);
			throw e;
		}
	}
}
