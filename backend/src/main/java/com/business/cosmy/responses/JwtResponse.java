package com.business.cosmy.responses;

import lombok.Data;

@Data
public class JwtResponse {
 private String accessToken;
 private String username;
 private String email;


 public JwtResponse(String accessToken, String username, String email){
    this.accessToken = accessToken;
    this.username = username;
    this.email = email;
 }

}
