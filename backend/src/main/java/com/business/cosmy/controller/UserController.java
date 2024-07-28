package com.business.cosmy.controller;

import java.util.ArrayList;
import java.util.List;

import javax.management.relation.Role;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.LoginDTO;
import com.business.cosmy.entity.Roles;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.TwcRoleService;
import com.business.cosmy.services.TwcUserService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    TwcUserService twcUserService;

    @Autowired
    TwcRoleService twcRoleService;

    @GetMapping("list")
    public ResponseEntity<?> getTwcUserList() throws CustomException {
        List<TwcUsers> users = new ArrayList<>();
        users = twcUserService.findAll();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/get")
    public ResponseEntity<?> getEmpId(@RequestParam String empId) {

        List<TwcUsers> user = twcUserService.findByEmpIdAndFlagDel(empId);
        return ResponseEntity.ok(user);
    }

    @GetMapping("/role")
    public ResponseEntity<?> getRole() throws CustomException {
        try {
            List<Roles> role = twcRoleService.findByFlagDel(0);
            return ResponseEntity.ok(role);
        } catch (Exception e) {
            throw new CustomException("Cannot find role data : " + e.getMessage());
        }

    }


}
