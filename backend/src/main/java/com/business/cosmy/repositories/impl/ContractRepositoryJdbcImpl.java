package com.business.cosmy.repositories.impl;


import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.ContractDTO;
import com.business.cosmy.dto.CustomerDTO;
import com.business.cosmy.entity.Contracts;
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
    public int findTotalContract(Integer companyId, String contractStart, String contractEnd) {
        String sSql = "WITH DateOverlapCheck AS ( " +
                      "    SELECT COUNT(*) AS Case1Result " +
                      "    FROM CM_MAS_CONTRACTS " +
                      "    WHERE COMPANY_ID = ? " +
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
                      "    WHERE COMPANY_ID = ? " +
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
            total = jdbcTemplate.queryForObject(sSql, Integer.class, companyId, contractStart, contractEnd, 
            		companyId, contractStart, contractEnd);
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        return total;
    }

    @Override
    public Page<Contracts> findAll(Pageable pageable, Integer companyId) {
        String baseSql = "SELECT * FROM CM_MAS_CONTRACTS ";
        List<Object> params = new ArrayList<>();

        if (companyId != null) {
            baseSql += "WHERE COMPANY_ID = ? ";
            params.add(companyId);
        }
        String sortClause = "CONTRACT_ID ASC";

        baseSql += " ORDER BY " + sortClause + " OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";
        params.add(pageable.getPageNumber() * pageable.getPageSize()); 
        params.add(pageable.getPageSize()); 

        List<Contracts> customerList = new ArrayList<>();
        try {
            customerList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Contracts.class), params.toArray());
        } catch (DataAccessException e) {
            System.out.println("Error fetching data: " + e.getMessage());
        }

        String countSql = "SELECT COUNT(*) FROM CM_MAS_CONTRACTS ";
        List<Object> countParams = new ArrayList<>();
        if (companyId != null) {
            baseSql += "WHERE COMPANY_ID = ? ";
            countParams.add(companyId);
        }

        int total = 0;
        try {
            total = jdbcTemplate.queryForObject(countSql, Integer.class, countParams.toArray());
        } catch (DataAccessException e) {
            System.out.println("Error fetching total count: " + e.getMessage());
        }

        return new PageImpl<>(customerList, pageable, total);
    }

}
