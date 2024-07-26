package com.business.cosmy.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.Roles;
import com.business.cosmy.repositories.TwcRoleRepository;

@Service
public class TwcRoleService {

    @Autowired
    TwcRoleRepository twcRoleRepository;

    public List<Roles> findAllByFlagDel(Integer flagDel){

        return twcRoleRepository.findAllByFlagDel(flagDel);
    }

    public List<Roles> findByFlagDel(Integer flagDel){
        return twcRoleRepository.findByFlagDel(flagDel);
    }
}
