package com.business.cosmy.dto;

import lombok.Data;

@Data
public class AuthenUserDTO {
    private String empId;
    private String nameTh;
    private String surnameTh;
    private String nameEn;
    private String surnameEn;
    private String departmentTh;
    private String email;
    private String role;
    private String accessToken;
}
