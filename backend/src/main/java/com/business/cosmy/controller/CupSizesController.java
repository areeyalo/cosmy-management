package com.business.cosmy.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.entity.CupSizes;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.CupSizesService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/cupsizes")
public class CupSizesController {

	@Autowired
	CupSizesService cupSizesService;

	@PutMapping("/update/setflagdel")
	public ResponseEntity<String> updateFlagDel(@RequestBody CupSizes cupSizes, @RequestParam String empId)
			throws CustomException {
		try {
			cupSizesService.updateFlagDel(cupSizes, empId);
			return ResponseEntity.ok("success");
		} catch (Exception e) {
			throw new CustomException("Cannot Get CupSizes Data: " + e.getMessage());
		}
	}

}
