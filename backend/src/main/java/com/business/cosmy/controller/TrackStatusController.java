package com.business.cosmy.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.TrackStatusResponse;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.CompanyService;
import com.business.cosmy.services.ShippingAddressService;
import com.business.cosmy.services.TrackStatusService;

import jakarta.servlet.http.HttpServletResponse;

import com.business.cosmy.dto.StepIdGroupDTO;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/trackstatus")
public class TrackStatusController {

	@Autowired
	private TrackStatusService trackStatusService;

	@Autowired
	CompanyService companyService;

	@Autowired
	ShippingAddressService shippingAddressService;

	@GetMapping("/trackStatus")
	public ResponseEntity<TrackStatusResponse> findByCustomerId(@RequestParam(defaultValue = "0") Integer pageNo,
			@RequestParam(defaultValue = "20") Integer pageSize,
			@RequestParam(defaultValue = "orderDate,stepId_group") String sortBy,
			@RequestParam(required = false, defaultValue = "") String search,
			@RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") String startDate,
			@RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") String endDate,
			@RequestParam(required = false, defaultValue = "") Integer filterId_group) throws CustomException {

		try {
			TrackStatusResponse response = trackStatusService.findByCustomerId(pageNo, pageSize, sortBy, search,
					startDate, endDate, filterId_group);
			return new ResponseEntity<>(response, HttpStatus.OK);
		} catch (Exception e) {
			throw new CustomException("Cannot Get Customer Data: " + e.getMessage());
		}
	}

	@GetMapping("/stepIdGroup")
	public ResponseEntity<List<StepIdGroupDTO>> getStepIdGroup() {
		List<StepIdGroupDTO> stepIdGroupList = trackStatusService.getStepIdGroup();
		return ResponseEntity.ok(stepIdGroupList);
	}

	@GetMapping("/printQuotationReport/orderno/{orderno}")
	public void exportprintQuotationReport(
			HttpServletResponse response,
			@PathVariable String orderno) {
		try {
			response.setContentType("application/pdf");
			String headerKey = "Content-Disposition";
			String headerValue = "attachment; filename=PrintQuotationReport" + orderno + ".pdf";
			response.setHeader(headerKey, headerValue);

			trackStatusService.generateQuotationReport(response, orderno);

		} catch (Exception e) { 
			e.printStackTrace(); 
		
			try {
				response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
						"Error generating report: " + e.getMessage());
			} catch (IOException ioException) {
				ioException.printStackTrace();
			}
		}
	}
	@GetMapping("/printQuotationReportNoItem/orderno/{orderno}")
	public void exportprintQuotationReportNoItem (
			HttpServletResponse response,
			@PathVariable String orderno) {
		try {
			response.setContentType("application/pdf");
			String headerKey = "Content-Disposition";
			String headerValue = "attachment; filename=PrintQuotationReport" + orderno + ".pdf";
			response.setHeader(headerKey, headerValue);

			trackStatusService.generateQuotationReportNoItem(response, orderno);

		} catch (Exception e) { 
			e.printStackTrace(); 
		
			try {
				response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
						"Error generating report: " + e.getMessage());
			} catch (IOException ioException) {
				ioException.printStackTrace();
			}
		}
	}
	
}
