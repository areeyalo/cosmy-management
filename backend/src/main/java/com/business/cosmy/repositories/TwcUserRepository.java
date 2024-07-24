package com.business.cosmy.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.TwcUsers;

public interface TwcUserRepository extends JpaRepository<TwcUsers, Integer> {

    List<TwcUsers> findByEmpIdAndFlagDel(String empId, Integer flagDel);
}
