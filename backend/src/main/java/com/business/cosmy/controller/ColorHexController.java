package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.ColorHexDTO;
import com.business.cosmy.dto.ColorHexResponse;
import com.business.cosmy.entity.ColorHex;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.ColorHexService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/colorhex")
public class ColorHexController {

	@Autowired
	ColorHexService colorHexService;

	@GetMapping("/list")
	public ResponseEntity<ColorHexResponse> getAllColorHexs(
			@RequestParam(defaultValue = "0") Integer pageNo,
			@RequestParam(defaultValue = "10") Integer pageSize,
			@RequestParam(defaultValue = "colorId") String sortBy,
			@RequestParam(required = false, defaultValue = "") String search) throws CustomException {
		try {
			Page<ColorHexDTO> response = colorHexService.findAll(pageNo, pageSize, sortBy, search);
			List<ColorHexDTO> listColorHex = response.getContent();
			ColorHexResponse result = new ColorHexResponse();
			result.setTotal(response.getTotalElements());
			result.setColorHexList(listColorHex);
			return new ResponseEntity<>(result, HttpStatus.OK);
		} catch (Exception e) {
			throw new CustomException("Cannot Get Color Hex Data: " + e.getMessage());
		}
	}

	@GetMapping("/list/alls")
	public ResponseEntity<List<ColorHexResponse>> getListAllColorHexs() throws CustomException {
		try {
			List<ColorHexResponse> result = colorHexService.findAll();
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get List Color Hex Data: " + e.getMessage());
		}
	}

	@PostMapping("/saveorupdate")
	public ResponseEntity<ColorHex> saveOrUpdate(@RequestBody ColorHex colorHex, @RequestParam String empId)
			throws CustomException {
		try {
			ColorHex result = colorHexService.saveOrUpdate(colorHex, empId);
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get Color Hex Data: " + e.getMessage());
		}
	}

	@PutMapping("/update/setflagdel")
	public ResponseEntity<String> updateFlagDel(@RequestBody ColorHex colorHex, @RequestParam String empId)
			throws CustomException {
		try {
			colorHexService.updateFlagDel(colorHex, empId);
			return ResponseEntity.ok("success");
		} catch (Exception e) {
			throw new CustomException("Cannot Get Color Hex Data: " + e.getMessage());
		}
	}

	@DeleteMapping("/delete")
	public String deleteColorHexData(@RequestParam Integer colorId, @RequestParam String empId) throws CustomException {
		try {
			colorHexService.deleteColorHex(colorId, empId);
			return "success";
		} catch (Exception e) {
			throw new CustomException("Cannot Delete Color Hex Data : " + e.getMessage());
		}
	}
}
