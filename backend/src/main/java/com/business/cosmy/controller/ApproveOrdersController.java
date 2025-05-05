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

import com.business.cosmy.dto.ApproveOrdersDTO;
import com.business.cosmy.dto.ApproveOrdersResponse;
import com.business.cosmy.dto.CompanyResponse;
import com.business.cosmy.dto.OrderProfile;
//import com.business.cosmy.dto.TrackStatusDTO;
//import com.business.cosmy.dto.TrackStatusResponse;
import com.business.cosmy.entity.Company;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.ApproveOrdersService;
import com.business.cosmy.services.CompanyService;
import com.business.cosmy.services.ShippingAddressService;
//import com.business.cosmy.services.TrackStatusService;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.business.cosmy.dto.StepIdGroupDTO;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/approve")
public class ApproveOrdersController {
    
    @Autowired
    private ApproveOrdersService approveOrdersService;

    @Autowired
	CompanyService companyService;

    @Autowired
    ShippingAddressService shippingAddressService;

    @GetMapping("/approveOrders")
    public ResponseEntity<ApproveOrdersResponse> findByCustomerId(
            @RequestParam(defaultValue = "0") Integer pageNo,
            @RequestParam(defaultValue = "20") Integer pageSize,
            @RequestParam(defaultValue = "orderDate,stepId_group") String sortBy,
            @RequestParam(required = false, defaultValue = "") String search,
			@RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") String startDate,
        @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") String endDate,
        @RequestParam(required = false, defaultValue = "") Integer filterId_group)
           throws CustomException{

			System.out.println("Received Start Date: " + startDate);
			System.out.println("Received End Date: " + endDate);
                System.out.println("Page No: " + pageNo + ", Page Size: " + pageSize + ", Search: " + search);

   try {
	        Page<ApproveOrdersDTO> response = approveOrdersService.findByCustomerId(pageNo, pageSize, sortBy, search, startDate, endDate, filterId_group);
            System.out.println("Result: " + response.getContent());
	        List<ApproveOrdersDTO> listApproveOrders = response.getContent();
                System.out.println("Fetched Order Approve: " + listApproveOrders);

			ApproveOrdersResponse result = new ApproveOrdersResponse();
			result.setTotal(response.getTotalElements());
			result.setApproveOrdersList(listApproveOrders);

	        return new ResponseEntity<>(result, HttpStatus.OK);
	    } catch (Exception e) {
	        throw new CustomException("Cannot Get Customer Data: " + e.getMessage());
	    }
    }

    @GetMapping("/stepIdGroup")
    public ResponseEntity<List<StepIdGroupDTO>> getStepIdGroup() {
        List<StepIdGroupDTO> stepIdGroupList = approveOrdersService.getStepIdGroup();
        return ResponseEntity.ok(stepIdGroupList);
    }
}
