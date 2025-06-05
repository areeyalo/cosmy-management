package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.entity.SapSalesOrderH;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.ApproveOrdersService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/approve")
public class ApproveOrdersController {
    
    @Autowired
    private ApproveOrdersService approveOrdersService;

    @GetMapping("/saledata")
    public ResponseEntity<List<SapSalesOrderH>> findSaleOrder(@RequestParam String orderNo) throws CustomException {
        try {
            List<SapSalesOrderH> result = approveOrdersService.findSaleOrder(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Role Data: " + e.getMessage());
        }
    }
    
    @GetMapping("/list/detail")
    public ResponseEntity<OrderProfile> OrderDetailCalDiscountRate(@RequestParam String orderNo)
            throws CustomException {
        try {
            OrderProfile result = approveOrdersService.OrderDetailCalDiscountRate(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }
    
    @PutMapping("/{orderNo}/update/approve")
    public ResponseEntity<ResponseDTO> updateApproveOrder(@PathVariable String orderNo, @RequestParam String userId) {
        try {
        	ResponseDTO response = approveOrdersService.updateApproveOrder(orderNo, userId);
            return ResponseEntity.ok(response); 
        } catch (Exception e) {
            return ResponseEntity.status(500).build(); 
        }
    }
}
