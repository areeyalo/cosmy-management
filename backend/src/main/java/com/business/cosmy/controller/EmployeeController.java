package com.business.cosmy.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.EmployeeDTO;
import com.business.cosmy.entity.TwcUserBusiness;
import com.business.cosmy.entity.TwcUserRole;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.EmployeeService;
import com.business.cosmy.services.TwcUserBusinessService;
import com.business.cosmy.services.TwcUserService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/employee")
public class EmployeeController {

    @Autowired
    EmployeeService employeeService;

    @Autowired
    TwcUserService twcUserService;

    @Autowired
    TwcUserBusinessService twcUserBusinessService;
   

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
    public ResponseEntity<?> InsertEmployeeData(@RequestBody TwcUsers user) throws CustomException {
        try {
            LocalDateTime ldt = LocalDateTime.now();
            user.setCreatedOn(ldt);
            user.setFlagDel(0);
            TwcUsers result = twcUserService.saveTwcUsers(user);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Save Employee Data : " + e.getMessage());
        }
    }

    @PutMapping("/update")
    public ResponseEntity<?> updateEmployeeFlagDel(@RequestBody TwcUsers user) throws CustomException {
        try {

            Integer flagDel = user.getFlagDel();
            Integer userId = user.getUserId();
            // Update Flag Del
            twcUserService.updateTwcUsersFlagDel(flagDel, userId);
            return ResponseEntity.ok("success");
        } catch (Exception e) {
            throw new CustomException("Cannot Update Employee Data : " + e.getMessage());
        }
    }

    @PutMapping("/updatedata")
    public ResponseEntity<?> updateEmployeeData(@RequestBody TwcUsers user) throws CustomException {
        try {
            // delete business list
            Integer totalRow = twcUserBusinessService.deleteByEmpId(user.getEmpId());
            // delete role list
            Integer role = twcUserBusinessService.deleteRolesByEmpId(user.getEmpId());
            // Save Business
            List<TwcUserBusiness> result = twcUserBusinessService.saveTwcBusiness(user.getBusinessList());
            // Save Roles
            List<TwcUserRole> roleList = twcUserBusinessService.saveTwcUserRole(user.getTwcRoleList());
            // Update data
            LocalDateTime ldt = LocalDateTime.now();
            twcUserService.updateTwcUserData(user.getRoleId(), ldt, user.getUpdatedBy(), user.getUserId());
            return ResponseEntity.ok("success");
        } catch (Exception e) {
            throw new CustomException("Cannot Update Employee Data : " + e.getMessage());
        }
    }

    @DeleteMapping("/delete")
    public String deleteEmployeeData(@RequestParam Integer userId) throws CustomException {
        try {
            // delete user
            twcUserService.deleteTwcUsers(userId);
            return "success";
        } catch (Exception e) {
            throw new CustomException("Cannot Delete Employee Data : " + e.getMessage());
        }
    }

}
