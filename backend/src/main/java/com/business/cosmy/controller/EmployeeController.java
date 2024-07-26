package com.business.cosmy.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.EmployeeDTO;
import com.business.cosmy.dto.TwcUserDTO;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.EmployeeService;
import com.business.cosmy.services.TwcUserService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;



@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/employee")
public class EmployeeController {

    @Autowired
    EmployeeService employeeService;

    @Autowired
    TwcUserService twcUserService;

    @GetMapping("/empId")
    public ResponseEntity<?> getMethodName(@RequestParam String empId) throws CustomException {
        JSONArray arr = employeeService.getEmployeeInfo(empId);
        JSONObject obj = arr.getJSONObject(0);
        EmployeeDTO emp = new EmployeeDTO();
        emp.setFirstNameTh(obj.getString("firstname_th"));
        emp.setSurnameTh(obj.getString("surname_th"));
        emp.setFirstNameEn(obj.getString("firstname_en"));
        emp.setSurnameEn(obj.getString("surname_en"));
        emp.setEmpId(obj.getString("empid"));
        emp.setDept(obj.getString("dept"));
        emp.setDeptTh(obj.getString("deptth"));   
        return ResponseEntity.ok(emp);
    }

    @PutMapping("/add")
    public ResponseEntity<?> InsertEmployeeData(@RequestBody TwcUsers user) throws CustomException{
        try{
            LocalDateTime ldt = LocalDateTime.now();
            user.setCreatedOn(ldt);   
            String result = twcUserService.saveTwcUsers(user);
            return ResponseEntity.ok(result);
        }catch(Exception e){
            throw new CustomException("Cannot Save Employee Data : " + e.getMessage());
        }
       
    }
    

}
