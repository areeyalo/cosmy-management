package com.business.cosmy.services;

import java.util.List;

import org.hibernate.Session;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.TwcUserDTO;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.TwcUserRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

@Service
public class TwcUserService {

    @Autowired
    TwcUserRepository twcUserRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public List<TwcUsers> findByEmpIdAndFlagDel(String empId) {
        // Session session = entityManager.unwrap(Session.class);
        // session.enableFilter("filterFlag");
        Integer flagDel = 0;
        return twcUserRepository.findByEmpIdAndFlagDel(empId, flagDel);
    }

    public List<TwcUsers> findAll() {
        Session session = entityManager.unwrap(Session.class);
        session.enableFilter("filterFlag");
        return twcUserRepository.findAll();
    }

    public String saveTwcUsers(TwcUsers entity) throws CustomException {
        try {
            twcUserRepository.save(entity);
            return "success";
        } catch (Exception e) {
            throw new CustomException("Cannot Insert User : " + e.getMessage());
        }
    }

}
