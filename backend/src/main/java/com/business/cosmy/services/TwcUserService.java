package com.business.cosmy.services;

import java.time.LocalDateTime;
import java.util.List;

import org.hibernate.Session;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.repository.Modifying;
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

    @Modifying
    @Transactional
    public TwcUsers saveTwcUsers(TwcUsers entity) {
        return twcUserRepository.save(entity);
    }

    @Modifying
    @Transactional
    public void updateTwcUsersFlagDel(Integer flagDel, Integer userId) {
        twcUserRepository.updateFlagDel(flagDel, userId);
    }

    @Modifying
    @Transactional
    public void updateTwcUserData(String role, LocalDateTime ldt, String updatedBy, Integer userId) {
        twcUserRepository.updateTwcUserData(role, ldt, updatedBy, userId);
    }

    public void deleteTwcUsers(Integer userId) {
        twcUserRepository.deleteById(userId);
    }

}
