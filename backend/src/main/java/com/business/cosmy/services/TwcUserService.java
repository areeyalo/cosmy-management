package com.business.cosmy.services;

import java.util.List;

import org.hibernate.Session;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.repositories.TwcUserRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Service
public class TwcUserService {

    @Autowired
    TwcUserRepository twcUserRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public List<TwcUsers> findByEmpIdAndFlagDel(String empId){
        // Session session = entityManager.unwrap(Session.class);
        // session.enableFilter("filterFlag");
        Integer flagDel = 0;
        return twcUserRepository.findByEmpIdAndFlagDel(empId, flagDel);
    }
}
