package com.business.cosmy.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.TwcUserBusiness;
import java.util.List;


public interface TwcUserBusinessRepository extends JpaRepository<TwcUserBusiness, Integer>{

   List<TwcUserBusiness> findByEmpId(String empId);
   
   Integer deleteByEmpId(String empId);
   
   List<TwcUserBusiness> findByEmpIdAndFlagDel(String empId, Boolean flagDel);
} 