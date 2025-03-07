package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.BusColorsResponse;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.BusColorsService;
import com.business.cosmy.services.BusinessService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/buscolors")
public class BusColorsController {

	@Autowired
	BusinessService businessService;

	@Autowired
	BusColorsService busColorsService;

	@GetMapping("/listbybus")
	public ResponseEntity<List<BusColorsResponse>> getAllBusColorByProductId(@RequestParam String productCode)
			throws CustomException {
		try {

			// find bus id
			int busId = businessService.findByProductCode(productCode);

			List<BusColorsResponse> result = busColorsService.findAllBusColorByBusId(busId);
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get List Bus Colors Data: " + e.getMessage());
		}
	}

}
