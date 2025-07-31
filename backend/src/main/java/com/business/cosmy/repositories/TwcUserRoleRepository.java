package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.TwcUserRole;

public interface TwcUserRoleRepository extends JpaRepository<TwcUserRole, Integer> {

	List<TwcUserRole> findByEmpIdAndFlagDel(String empId, Boolean flagDel);

	Integer deleteByEmpId(String empId);
}
