package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.RoleCustomers;

public interface RoleCustomersRepository extends JpaRepository<RoleCustomers, Integer>{
	
	List<RoleCustomers> findAll();

}
