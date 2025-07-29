package com.business.cosmy.entity;

import java.time.LocalDateTime;
import java.util.List;

import org.hibernate.annotations.Filter;

import com.business.cosmy.dto.RoleListDTO;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Data;

@Entity
@Table(name = "CM_TWC_USERS")
@Data
public class TwcUsers {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "USER_ID")
	private Integer userId;

	@Column(name = "EMP_ID")
	private String empId;

	@Column(name = "EMP_NAME")
	private String empName;

	@Column(name = "EMP_SURNAME")
	private String empSurname;

	@Column(name = "EMP_NAME_EN")
	private String empNameEn;

	@Column(name = "EMP_SURNAME_EN")
	private String empSurnameEn;

	@Column(name = "ROLE_ID")
	private Integer roleId;

	@Column(name = "FLAG_DEL")
	private Integer flagDel;

	@Column(name = "UPDATED_ON")
	private LocalDateTime updatedOn;

	@Column(name = "UPDATED_BY")
	private String updatedBy;

	@Column(name = "CREATED_ON")
	private LocalDateTime createdOn;

	@Column(name = "CREATED_BY")
	private String createdBy;

	@OneToMany(cascade = CascadeType.ALL)
	@JoinColumn(name = "EMP_ID", referencedColumnName = "EMP_ID")
	@Filter(name = "filterFlag")
	private List<TwcUserBusiness> businessList;
    
	@OneToMany(cascade = CascadeType.ALL)
	@JoinColumn(name = "EMP_ID", referencedColumnName = "EMP_ID")
	private List<TwcUserRole> twcRoleList;
}
