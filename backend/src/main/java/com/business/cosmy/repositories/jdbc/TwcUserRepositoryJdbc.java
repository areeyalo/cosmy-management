package com.business.cosmy.repositories.jdbc;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.entity.TwcUsers;

public interface TwcUserRepositoryJdbc {

        Page<TwcUsers> findAll(Pageable pageable, String search);

        TwcUsers findUserByEmpIdAndFlagDel(String empId, Integer flagDel);
}
