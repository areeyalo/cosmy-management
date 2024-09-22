package com.business.cosmy.controller;

import java.util.ArrayList;
import java.util.List;

import javax.management.relation.Role;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.TwcUsersResponse;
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
        users = twcUserService.findByEmpIdAndFlagDel(null);
        return ResponseEntity.ok(users);
    }

    @GetMapping("list/query")
    public ResponseEntity<?> getTwcUserListQuery(
            @RequestParam(defaultValue = "0") Integer pageNo,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(defaultValue = "empId") String sortBy,
            @RequestParam(required = false, defaultValue = "") String search) throws CustomException {
        try {
            Page<TwcUsers> response = twcUserService.findAll(pageNo, pageSize, sortBy, search);
            List<TwcUsers> listUsers = response.getContent();
			TwcUsersResponse result = new TwcUsersResponse();
			result.setTotal(response.getTotalElements());
			result.setTwcUserDTOs(listUsers);
			return new ResponseEntity<>(result, HttpStatus.OK);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Users Data: " + e.getMessage());
        }

        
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
