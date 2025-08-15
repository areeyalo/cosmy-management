package com.business.cosmy.controller;

import java.util.ArrayList;
import java.util.List;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.AuthenUserDTO;
import com.business.cosmy.dto.ErrorDTO;
import com.business.cosmy.dto.LoginDTO;
import com.business.cosmy.dto.RoleListDTO;
import com.business.cosmy.entity.Roles;
import com.business.cosmy.entity.TwcUserBusiness;
import com.business.cosmy.entity.TwcUserRole;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.TwcRoleRepository;
import com.business.cosmy.repositories.TwcUserRepository;
import com.business.cosmy.repositories.TwcUserRoleRepository;
import com.business.cosmy.repositories.jdbc.TwcUserRepositoryJdbc;
import com.business.cosmy.responses.JwtResponse;
import com.business.cosmy.services.AdAuthorizeService;
import com.business.cosmy.services.AuthenService;
import com.business.cosmy.services.TwcUserBusinessService;
import com.business.cosmy.services.TwcUserService;
import com.business.cosmy.utils.JwtUtil;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/auth")
public class AuthenController {

    @Autowired
    AuthenService authenService;

    @Autowired
    AdAuthorizeService adAuthorizeService;

    @Autowired
    JwtUtil jwtUtil;

    @Autowired
    TwcUserService twcUserService;
    
    @Autowired
    TwcUserBusinessService twcUserBusinessService;
    
    @Autowired
    TwcRoleRepository twcRoleRepository;
    
    @Autowired
    TwcUserRepositoryJdbc twcUserRepositoryJdbc;
    
    @Autowired
    TwcUserRoleRepository twcUserRoleRepository;

    @PostMapping("/signin")
    public ResponseEntity<?> authen(@RequestBody LoginDTO login) throws CustomException {
        String username = login.getUsername().trim();
        String password = login.getPassword().trim();

        // find ad login
        JSONObject result = adAuthorizeService.getAuthenTwc(username, password);
        if (result.has("error")) {
            ErrorDTO err = new ErrorDTO();
            err.setCode(403);
            err.setStatus("error");
            err.setMessage(result.getString("error"));
            return ResponseEntity.status(403).body(err);
        } else {

            AuthenUserDTO user = new AuthenUserDTO();
            JSONObject data = result.getJSONObject("data");
            user.setEmpId(data.getString("uid"));
            user.setNameTh(data.getString("empNameTh"));
            user.setSurnameTh(data.getString("empSurnameTh"));
            user.setNameEn(data.getString("cn"));
            user.setSurnameEn(data.getString("empSurname"));
            user.setDepartmentTh(data.getString("empDeptTh"));
            user.setEmail(data.getString("empIntramail"));

            //set access token
            String jwt2 = jwtUtil.generateJwtTokenMember(user);
            user.setAccessToken(jwt2); 

            //find enable user
            
            //find role
            List<TwcUsers> twcUsers = twcUserService.findExistingEmpId(user.getEmpId());
            List<TwcUserBusiness> listTwcBus = twcUserBusinessService.findByEmpIdAndFlagDel(user.getEmpId(),false);
            if(twcUsers.size() > 0){
                
                List<TwcUserRole> twcUserRole = twcUserRoleRepository.findByEmpIdAndFlagDel(user.getEmpId(), false);
                for(TwcUserRole twcrole : twcUserRole) {
                	Roles roles = twcRoleRepository.findRoleByRoleId(twcrole.getRoleId());
                	twcrole.setRole(roles);
                }
                user.setTwcRoleList(twcUserRole);
                
                List<TwcUserBusiness> twcBuses = new ArrayList<>();
                for(TwcUserBusiness bus : listTwcBus) {
                	TwcUserBusiness twcBus = new TwcUserBusiness();
                	twcBus.setBusName(bus.getBusName());
                	twcBuses.add(twcBus);
                }
                user.setListBusName(twcBuses);
                return ResponseEntity.ok(user);

            }else{
                ErrorDTO err = new ErrorDTO();
                err.setCode(403);
                err.setStatus("error");
                err.setMessage("ไม่พบสิทธิ์เข้าใช้งานในระบบ กรุณาตรวจสอบ");
                return ResponseEntity.status(403).body(err);
            }
           

        }
    }
    
    @PostMapping("/bypass")
    public ResponseEntity<?> bypassAuth(@RequestParam String empId) throws CustomException {
    	
    	TwcUsers result = twcUserService.findUserByEmpId(empId);

        // find ad login
        if (result == null) {
            ErrorDTO err = new ErrorDTO();
            err.setCode(403);
            err.setStatus("error");
            err.setMessage("error");
            return ResponseEntity.status(403).body(err);
        } else {

            AuthenUserDTO user = new AuthenUserDTO();
            user.setEmpId(result.getEmpId());
            user.setNameTh(result.getEmpName());
            user.setSurnameTh(result.getEmpSurname());
            user.setNameEn(result.getEmpNameEn());
            user.setSurnameEn(result.getEmpSurnameEn());
            //set access token
            String jwt2 = jwtUtil.generateJwtTokenMember(user);
            user.setAccessToken(jwt2); 

            //find enable user
            
            //find role
            List<TwcUsers> twcUsers = twcUserService.findExistingEmpId(user.getEmpId());
            List<TwcUserBusiness> listTwcBus = twcUserBusinessService.findByEmpIdAndFlagDel(user.getEmpId(),false);
            if(twcUsers.size() > 0){
                
                List<TwcUserRole> twcUserRole = twcUserRoleRepository.findByEmpIdAndFlagDel(user.getEmpId(), false);
                for(TwcUserRole twcrole : twcUserRole) {
                	Roles roles = twcRoleRepository.findRoleByRoleId(twcrole.getRoleId());
                	twcrole.setRole(roles);
                }
                user.setTwcRoleList(twcUserRole);
                
                List<TwcUserBusiness> twcBuses = new ArrayList<>();
                for(TwcUserBusiness bus : listTwcBus) {
                	TwcUserBusiness twcBus = new TwcUserBusiness();
                	twcBus.setBusName(bus.getBusName());
                	twcBuses.add(twcBus);
                }
                user.setListBusName(twcBuses);
                return ResponseEntity.ok(user);

            }else{
                ErrorDTO err = new ErrorDTO();
                err.setCode(403);
                err.setStatus("error");
                err.setMessage("ไม่พบสิทธิ์เข้าใช้งานในระบบ กรุณาตรวจสอบ");
                return ResponseEntity.status(403).body(err);
            }
           

        }
    }
}
