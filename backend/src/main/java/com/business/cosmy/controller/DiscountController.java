package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.entity.DiscountRate;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.DiscountService;

import org.springframework.web.bind.annotation.GetMapping;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/discount")
public class DiscountController {

    @Autowired
    DiscountService discountService;

    @GetMapping("/get")
    public ResponseEntity<?> getDiscountData() throws CustomException {
        try {

            List<DiscountRate> result = discountService.findAllByActive(1);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Discount Rate Data: " + e.getMessage());
        }
    }

}
