package com.business.cosmy.repositories.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.repositories.jdbc.BusinessRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class BusinessRepositoryJdbcImpl implements BusinessRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public BusinessRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public int findBusIdByProductCode(String productCode) {
        String sql = "SELECT [BUS_ID] FROM [dbo].[CM_MAS_BUSINESS] AS mb";
        sql += " INNER JOIN [dbo].[CM_MAS_PRODGRP_CODE] AS pd ";
        sql += " ON mb.BUS_NAME = pd.BUS_NAME ";
        sql += " AND mb.FLAG_DEL = 0 AND pd.FLAG_DEL = 0 ";
        sql += " WHERE pd.PRODGRP_CODE = SUBSTRING(?, 1, 3)";

        int maxValue = 0;
        try {
            maxValue = jdbcTemplate.queryForObject(sql, Integer.class,
                    new Object[] {
                            productCode
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        return maxValue;
    }

}
