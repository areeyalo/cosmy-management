package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.TwcUserBusiness;
import com.business.cosmy.entity.TwcUserRole;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.repositories.TwcUserBusinessRepository;
import com.business.cosmy.repositories.TwcUserRoleRepository;

import jakarta.transaction.Transactional;

@Service
public class TwcUserBusinessService {

    @Autowired
    TwcUserBusinessRepository twcUserBusinessRepository;
    
    @Autowired
    TwcUserRoleRepository twcUserRoleRepository;

    public List<TwcUserBusiness> findByEmpId(String empId) {
        List<TwcUserBusiness> bus = twcUserBusinessRepository.findByEmpId(empId);
        return bus;
    }

    @Transactional
    public Integer deleteByEmpId(String empId) {
        return twcUserBusinessRepository.deleteByEmpId(empId);
    }

    @Modifying
    @Transactional
    public List<TwcUserBusiness> saveTwcBusiness(List<TwcUserBusiness> entities) {
        List<TwcUserBusiness> result = new ArrayList<TwcUserBusiness>();
        for(TwcUserBusiness entity : entities ){
            result.add(twcUserBusinessRepository.save(entity));
        }
        return result;
    }

	public List<TwcUserBusiness> findByEmpIdAndFlagDel(String empId, Boolean flagDel) {
		List<TwcUserBusiness> bus = twcUserBusinessRepository.findByEmpIdAndFlagDel(empId, false);
        return bus;
	}
	
    @Transactional
    public Integer deleteRolesByEmpId(String empId) {
        return twcUserRoleRepository.deleteByEmpId(empId);
    }
    
    @Modifying
    @Transactional
    public List<TwcUserRole> saveTwcUserRole(List<TwcUserRole> entities) {
        List<TwcUserRole> result = new ArrayList<TwcUserRole>();
        for(TwcUserRole entity : entities ){
            result.add(twcUserRoleRepository.save(entity));
        }
        return result;
    }

}
