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

import com.business.cosmy.entity.Business;
import com.business.cosmy.entity.ProductType;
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
    public Page<Business> findAll(Pageable pageable, String search) {
        String baseSql = "SELECT * FROM CM_MAS_BUSINESS AS B ";

        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            baseSql += "WHERE BUS_NAME LIKE ? "
                    + "OR BUS_DESC LIKE ? ";

            String searchPattern = "%" + search + "%";
            params.add(searchPattern);
            params.add(searchPattern);
        }

        // Ensure sorting by customerId by default
        String sortClause = pageable.getSort().isSorted() ? pageable.getSort().stream()
                .map(order -> {
                    switch (order.getProperty()) {
                        case "busId":
                            return "BUS_ID " + order.getDirection().name();
                        case "busName":
                            return "BUS_NAME " + order.getDirection().name();
                        default:
                            throw new IllegalArgumentException("Invalid sort field: " + order.getProperty());
                    }
                }).collect(Collectors.joining(", "))
                : "BUS_ID ASC";

        baseSql += " ORDER BY " + sortClause + " OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

        params.add(pageable.getPageNumber() * pageable.getPageSize());
        params.add(pageable.getPageSize());

        List<Business> busList = new ArrayList<>();

        try {
            busList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Business.class),
                    params.toArray());
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        String countSql = "SELECT COUNT(*) FROM CM_MAS_BUSINESS ";

        if (search != null && !search.trim().isEmpty()) {
            countSql += "WHERE BUS_NAME LIKE ? "
                    + "OR BUS_DESC LIKE ? ";
        }

        int total = jdbcTemplate.queryForObject(countSql, Integer.class,
                params.subList(0, params.size() - 2).toArray());

        return new PageImpl<>(busList, pageable, total);
    }

    @Override
    public Page<Business> findAllActive(Pageable pageable, String search) {
        String baseSql = "SELECT * FROM CM_MAS_BUSINESS AS B ";
        baseSql += "WHERE FLAG_DEL = 0 ";

        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            baseSql += "AND ( BUS_NAME LIKE ? "
                    + "OR BUS_DESC LIKE ? ) ";

            String searchPattern = "%" + search + "%";
            params.add(searchPattern);
            params.add(searchPattern);
        }

        // Ensure sorting by customerId by default
        String sortClause = pageable.getSort().isSorted() ? pageable.getSort().stream()
                .map(order -> {
                    switch (order.getProperty()) {
                        case "busId":
                            return "BUS_ID " + order.getDirection().name();
                        case "busName":
                            return "BUS_NAME " + order.getDirection().name();
                        default:
                            throw new IllegalArgumentException("Invalid sort field: " + order.getProperty());
                    }
                }).collect(Collectors.joining(", "))
                : "BUS_ID ASC";

        baseSql += " ORDER BY " + sortClause + " OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

        params.add(pageable.getPageNumber() * pageable.getPageSize());
        params.add(pageable.getPageSize());

        List<Business> busList = new ArrayList<>();

        try {
            busList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Business.class),
                    params.toArray());
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        String countSql = "SELECT COUNT(*) FROM CM_MAS_BUSINESS ";
        countSql += "WHERE FLAG_DEL = 0 ";

        if (search != null && !search.trim().isEmpty()) {
            countSql += "AND ( BUS_NAME LIKE ? "
                    + "OR BUS_DESC LIKE ? ) ";
        }

        int total = jdbcTemplate.queryForObject(countSql, Integer.class,
                params.subList(0, params.size() - 2).toArray());

        return new PageImpl<>(busList, pageable, total);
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

    @Override
    public List<Business> findAllActive() {
        String baseSql = " SELECT [BUS_ID],[BUS_NAME],[BUS_DESC],[FLAG_DEL],[PRODCUT_TYPE_ID] "
                + " FROM [dbo].[CM_MAS_BUSINESS] "
                + " WHERE [FLAG_DEL] = 0 "
                + " ORDER BY [BUS_ID] ASC";

        List<Business> businessList = new ArrayList<>();

        try {
            businessList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Business.class));
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return businessList;
    }

}
