package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.OrderDTO;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.OrderResponse;
import com.business.cosmy.entity.RoleCustomers;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.OrderService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/order")
public class OrderController {

	
	@Autowired
	OrderService orderService;

	@GetMapping("/list")
	public ResponseEntity<OrderResponse> getAllCustomer(
	        @RequestParam(defaultValue = "0") Integer pageNo,
	        @RequestParam(defaultValue = "5") Integer pageSize,
	        @RequestParam(defaultValue = "orderNo") String sortBy) throws CustomException {
	    try {
	        Page<OrderDTO> response = orderService.findAll(pageNo, pageSize, sortBy);
	        List<OrderDTO> listOrder = response.getContent();
	        OrderResponse result = new OrderResponse();
	        result.setTotal(response.getTotalElements());
	        result.setOrderList(listOrder);
	        return new ResponseEntity<>(result, HttpStatus.OK);
	    } catch (Exception e) {
	        throw new CustomException("Cannot Get Order Data: " + e.getMessage());
	    }
	}
	
    @GetMapping("/list/detail")
    public ResponseEntity<OrderProfile> getByOrderNo(@RequestParam String orderNo) throws CustomException {
        try {
            OrderProfile result = orderService.findByOrderNo(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }
    
    @PutMapping("/{orderNo}/status")
    public ResponseEntity<Void> updateOrderStatus(@PathVariable String orderNo) {
        try {
            orderService.updateStatusCheckQtyByOrderNo(orderNo);
            return ResponseEntity.ok().build(); 
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }
}
