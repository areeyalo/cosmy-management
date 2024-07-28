package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.entity.MasterBusiness;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.MasterBusinessService;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/master/business")
public class MasterBusinessController {

    @Autowired
    MasterBusinessService masterBusinessService;

    @GetMapping("list")
    public ResponseEntity<?> getMasterBusinessList() throws CustomException {
        try {
            List<MasterBusiness> bus = masterBusinessService.findByFlagDel(0);
            return ResponseEntity.ok(bus);
        } catch (Exception e) {
            throw new CustomException("Cannot find Master Business: " + e.getMessage());
        }
    }

}
