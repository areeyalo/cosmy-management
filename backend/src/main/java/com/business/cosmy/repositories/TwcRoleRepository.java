package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.Roles;

public interface TwcRoleRepository  extends JpaRepository<Roles, Integer>{

    List<Roles> findAllByFlagDel(Integer flagDel);
    List<Roles> findByFlagDel(Integer flagDel);
    Roles findRoleByRoleId(Integer roleId);
}     
