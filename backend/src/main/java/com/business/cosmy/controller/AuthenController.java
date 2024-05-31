package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.LoginDTO;
import com.business.cosmy.entity.UserAuthen;
import com.business.cosmy.responses.JwtResponse;
import com.business.cosmy.services.AuthenService;
import com.business.cosmy.services.HashingService;
import com.business.cosmy.utils.JwtUtil;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/auth")
public class AuthenController {

    @Autowired
    AuthenService authenService;

    @Autowired
    HashingService hashingService;

    @Autowired
    JwtUtil jwtUtil;

    @PostMapping("/signin")
    public ResponseEntity<?> authen(@RequestBody LoginDTO login) {
        String username = login.getUsername().trim();
        String password = login.getPassword().trim();
        String passwordHash = hashingService.HashStringToSHA256(password);
        System.out.println("Password Hash:" + passwordHash);

        UserAuthen authen = authenService.findUserAuthen(username).get(0);
        System.out.println("authen: " + authen);
        String passwordDb = authen.getPassword().trim();
        if (passwordHash.equals(passwordDb)) //validate
        {
            String jwt2 = jwtUtil.generateJwtTokenMember(authen);
            JwtResponse response = new JwtResponse(jwt2, username, authen.getEmail());
            return ResponseEntity.ok(response);
        }else{
            JwtResponse response = new JwtResponse("", username, "");
            return ResponseEntity.ok(response);
        }
       
    }
}
