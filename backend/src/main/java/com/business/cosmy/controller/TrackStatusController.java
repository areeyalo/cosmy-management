package com.business.cosmy.controller;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.CompanyResponse;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.TrackStatusDTO;
import com.business.cosmy.dto.TrackStatusResponse;
import com.business.cosmy.entity.Company;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.CompanyService;
import com.business.cosmy.services.ShippingAddressService;
import com.business.cosmy.services.TrackStatusService;
import com.fasterxml.jackson.databind.ObjectMapper;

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
    public ResponseEntity<TrackStatusResponse> findByCustomerId(
            @RequestParam(defaultValue = "0") Integer pageNo,
            @RequestParam(defaultValue = "20") Integer pageSize,
            @RequestParam(defaultValue = "orderDate,stepId_group") String sortBy,
            @RequestParam(required = false, defaultValue = "") String search,
            // @RequestParam(required = false, defaultValue ="startDate") String startDate, 
            // @RequestParam(required = false, defaultValue ="endDate") String endDate )
			@RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") String startDate,
        @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") String endDate,
        @RequestParam(required = false, defaultValue = "") Integer filterId_group)
           throws CustomException{

			System.out.println("Received Start Date: " + startDate);
			System.out.println("Received End Date: " + endDate);
                System.out.println("Page No: " + pageNo + ", Page Size: " + pageSize + ", Search: " + search);

   try {
	      TrackStatusResponse response = trackStatusService.findByCustomerId(pageNo, pageSize, sortBy, search, startDate, endDate, filterId_group);
            //System.out.println("Result: " + response.getContent());
	        //List<TrackStatusDTO> listTrackStatus = response.getContent();
                //System.out.println("Fetched Order History: " + listTrackStatus);

			// TrackStatusResponse result = new TrackStatusResponse();
			// result.setTotal(response.getTotalElements());
			// result.setTrackStatusList(listTrackStatus);

	        //TrackStatusDTO result = new TrackStatusDTO();
	        //result.setTotal(response.getTotalElements());
	        //result.setOrderHistoryList(listTrackStatus);
	        return new ResponseEntity<>(response, HttpStatus.OK);
	    } catch (Exception e) {
	        throw new CustomException("Cannot Get Customer Data: " + e.getMessage());
	    }
    }

    @GetMapping("/list/detail/busName")
    public ResponseEntity<OrderProfile> getByOrderNoAndBusName(@RequestParam String orderNo,@RequestParam List<String> busName) throws CustomException {
        try {
            OrderProfile result = trackStatusService.findByOrderNoAndBusName(orderNo, busName);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }
    
    @GetMapping("/list/detail")
    public ResponseEntity<OrderProfile> getByOrderNo(@RequestParam String orderNo) throws CustomException {
        try {
            OrderProfile result = trackStatusService.findByOrderNo(orderNo);
            System.out.println("Final API Response: " + new ObjectMapper().writeValueAsString(result));
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/list/detail/discount/nocal")
    public ResponseEntity<OrderProfile> OrderDetailDiscountRate(@RequestParam String orderNo) throws CustomException {
        try {
            OrderProfile result = trackStatusService.OrderDetailDiscountRate(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/list/detail/discount/temp/cal")
    public ResponseEntity<OrderProfile> OrderDetailCalTempDiscountRate(@RequestParam String orderNo) throws CustomException {
        try {
            OrderProfile result = trackStatusService.OrderDetailCalTempDiscountRate(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/list/detail/discount/cal")
    public ResponseEntity<OrderProfile> OrderDetailCalDiscountRate(@RequestParam String orderNo) throws CustomException {
        try {
            OrderProfile result = trackStatusService.OrderDetailCalDiscountRate(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/stepIdGroup")
    public ResponseEntity<List<StepIdGroupDTO>> getStepIdGroup() {
        List<StepIdGroupDTO> stepIdGroupList = trackStatusService.getStepIdGroup();
        return ResponseEntity.ok(stepIdGroupList);
    }
}
