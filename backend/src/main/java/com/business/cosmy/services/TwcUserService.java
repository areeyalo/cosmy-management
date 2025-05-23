package com.business.cosmy.services;

import java.time.LocalDateTime;
import java.util.List;

import org.hibernate.Session;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.Roles;
import com.business.cosmy.entity.TwcUserBusiness;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.repositories.TwcRoleRepository;
import com.business.cosmy.repositories.TwcUserBusinessRepository;
import com.business.cosmy.repositories.TwcUserRepository;
import com.business.cosmy.repositories.jdbc.TwcUserRepositoryJdbc;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

@Service
public class TwcUserService {

    @Autowired
    TwcUserRepository twcUserRepository;

    @Autowired
    TwcUserRepositoryJdbc twcUserRepositoryJdbc;

    @Autowired
    TwcUserBusinessRepository twcUserBusinessRepository;

    @Autowired
    TwcRoleRepository twcRoleRepository;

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

    public Page<TwcUsers> findAll(Integer pageNo, Integer pageSize, String sortBy, String search) {
        Sort sort = Sort.by(Sort.Direction.ASC, "userId");
        Pageable paging = PageRequest.of(pageNo, pageSize, sort);
        Page<TwcUsers> users = twcUserRepositoryJdbc.findAll(paging, search);
        for (TwcUsers user : users) {
            String empId = user.getEmpId();
            List<TwcUserBusiness> bus = twcUserBusinessRepository.findByEmpId(empId);
            Roles role = twcRoleRepository.findRoleByRoleId(user.getRoleId());
            user.setBusinessList(bus);
            user.setRole(role);
        }
        return users;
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
    public void updateTwcUserData(Integer roleId, LocalDateTime ldt, String updatedBy, Integer userId) {
        twcUserRepository.updateTwcUserData(roleId, ldt, updatedBy, userId);
    }

    public void deleteTwcUsers(Integer userId) {
        twcUserRepository.deleteById(userId);
    }

    public TwcUsers findUserByEmpId(String empId) {
        Integer flagDel = 0;
        return twcUserRepositoryJdbc.findUserByEmpIdAndFlagDel(empId, flagDel);
    }

}
