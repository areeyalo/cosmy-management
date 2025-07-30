package com.business.cosmy.dto;

import java.util.List;

import com.business.cosmy.entity.TwcUserBusiness;
import com.business.cosmy.entity.TwcUserRole;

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
    private Integer roleId;
    private String roleName;
    private String accessToken;
    List<TwcUserBusiness> listBusName;
    List<RoleListDTO> listRole;
	List<TwcUserRole> twcRoleList;
}
