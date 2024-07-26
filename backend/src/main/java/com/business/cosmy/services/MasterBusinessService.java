package com.business.cosmy.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.MasterBusiness;
import com.business.cosmy.repositories.MasterBusinessRepository;

@Service
public class MasterBusinessService {

    @Autowired
    MasterBusinessRepository masterBusinessRepository;

    public List<MasterBusiness> findByFlagDel(Integer flagDel){
        return masterBusinessRepository.findByFlagDel(flagDel);
    }
}
