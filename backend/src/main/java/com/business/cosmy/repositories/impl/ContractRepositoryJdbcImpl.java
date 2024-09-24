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
        String sSql = "WITH DateOverlapCheck AS ( " +
                      "    SELECT COUNT(*) AS Case1Result " +
                      "    FROM CM_MAS_CONTRACTS " +
                      "    WHERE COMPANY_CODE = ? " +
                      "      AND ( " +
                      "          (? BETWEEN CONTRACT_START AND CONTRACT_END) OR " +
                      "          (? BETWEEN CONTRACT_START AND CONTRACT_END) " +
                      "      ) " +
                      "), " +
                      "ContractEndCheck AS ( " +
                      "    SELECT CASE " +
                      "        WHEN COUNT(*) > 0 THEN 0 " +
                      "        ELSE 1 " +
                      "    END AS Case2Result " +
                      "    FROM CM_MAS_CONTRACTS " +
                      "    WHERE COMPANY_CODE = ? " +
                      "      AND CONTRACT_START = ? " +
                      "      AND CONTRACT_END < ? " +
                      ") " +
                      "SELECT CASE " +
                      "    WHEN (SELECT Case2Result FROM ContractEndCheck) = 0 THEN 0 " +
                      "    WHEN (SELECT Case1Result FROM DateOverlapCheck) = 1 " +
                      "         AND (SELECT Case2Result FROM ContractEndCheck) = 1 THEN 1 " +
                      " WHEN (SELECT Case1Result FROM DateOverlapCheck) = 0 " +
                      " AND (SELECT Case2Result FROM ContractEndCheck) = 1 THEN 0 " +
                      " ELSE 0 " +
                      "END AS TOTAL_CONTRACTS;";

        int total = 0;

        try {
            total = jdbcTemplate.queryForObject(sSql, Integer.class, companyCode, contractStart, contractEnd, 
                                                              companyCode, contractStart, contractEnd);
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        return total;
    }
}
