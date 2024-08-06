package com.business.cosmy.repositories.impl;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.repositories.jdbc.ContractRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class ContractRepositoryJdbcImpl implements ContractRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public ContractRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }
    
    @Override
    public int findTotalContract(String companyCode, String contractStart, String contractEnd) {
        String sSql = "SELECT COUNT(*) AS TOTAL_CONTRACTS " 
                + "FROM CM_MAS_CONTRACTS " 
                + "WHERE COMPANY_CODE = ? " 
                + "AND ( " 
                + "( ? BETWEEN CONTRACT_START AND CONTRACT_END) OR ( "
                + " ? BETWEEN CONTRACT_START AND CONTRACT_END) "
                + " ) ";

        int total = 0; 
        
        try {
        	total = jdbcTemplate.queryForObject(sSql, Integer.class, companyCode, contractStart, contractEnd);
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        return total;
    }
}
