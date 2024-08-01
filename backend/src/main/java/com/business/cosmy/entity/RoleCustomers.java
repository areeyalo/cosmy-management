package com.business.cosmy.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "CM_ROLES")
public class RoleCustomers {
	
	 	@Id
	    @GeneratedValue(strategy = GenerationType.AUTO)
	    @Column(name = "ROLE_ID")
	    private Integer roleId;

	    @Column(name = "ROLE_NAME")
	    private String roleName;

	    @Column(name = "FLAG_DEL")
	    private Integer flagDel;
}
