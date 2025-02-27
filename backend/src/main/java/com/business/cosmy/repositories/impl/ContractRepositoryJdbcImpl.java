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
                      "    SELECT COUNT(*) AS OverlapCount " +
                      "    FROM CM_MAS_CONTRACTS " +
                      "    WHERE COMPANY_ID = ? " +
                      "      AND (? BETWEEN CONTRACT_START AND CONTRACT_END " +
                      "           OR ? BETWEEN CONTRACT_START AND CONTRACT_END) " +
                      "), " +
                      "ContractStartCheck AS ( " +
                      "    SELECT COUNT(*) AS StartCount " +
                      "    FROM CM_MAS_CONTRACTS " +
                      "    WHERE COMPANY_ID = ? " +
                      "      AND CONTRACT_START = ? " +
                      "), " +
                      "ContractEndCheck AS ( " +
                      "    SELECT COUNT(*) AS InvalidEndCount " +
                      "    FROM CM_MAS_CONTRACTS " +
                      "    WHERE COMPANY_ID = ? " +
                      "      AND CONTRACT_START = ? " +
                      "      AND CONTRACT_END < ? " +
                      "), " +
                      "ContractEndInStartCheck AS ( " +
                      "    SELECT COUNT(*) AS EndInStartCount " +
                      "    FROM CM_MAS_CONTRACTS " +
                      "    WHERE COMPANY_ID = ? " +
                      "      AND CONTRACT_START = ? " +
                      ") " +
                      "SELECT CASE " +
                      "    WHEN (SELECT EndInStartCount FROM ContractEndInStartCheck) > 0 THEN 1 " +
                      "    WHEN (SELECT InvalidEndCount FROM ContractEndCheck) > 0 THEN 0 " +
                      "    WHEN (SELECT OverlapCount FROM DateOverlapCheck) > 0 " +
                      "         AND (SELECT StartCount FROM ContractStartCheck) = 0 THEN 1 " +
                      "    ELSE 0 " +
                      "END AS TOTAL_CONTRACTS";

        int total = 0;

        try {
            total = jdbcTemplate.queryForObject(sSql, Integer.class, 
                    companyId, contractStart, contractEnd,  // DateOverlapCheck
                    companyId, contractStart,               // ContractStartCheck
                    companyId, contractStart, contractEnd,  // ContractEndCheck
                    companyId, contractEnd                  // ContractEndInStartCheck
            );
        } catch (DataAccessException e) {
            System.out.println("Error executing SQL: " + e.getMessage());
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
