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

import com.business.cosmy.entity.ProductImage;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.repositories.jdbc.TwcUserRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class TwcUserRepositoryJdbcImpl implements TwcUserRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    public TwcUserRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Page<TwcUsers> findAll(Pageable pageable, String search) {
        String baseSql = "SELECT * "
                + "FROM CM_TWC_USERS AS USR ";

        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            baseSql += "WHERE EMP_ID LIKE ? "
                    + "OR EMP_NAME LIKE ? "
                    + "OR EMP_SURNAME LIKE ? "
                    + "OR ROLE LIKE ? ";

            String searchPattern = "%" + search + "%";
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
        }

        // Ensure sorting by customerId by default
        String sortClause = pageable.getSort().isSorted() ? pageable.getSort().stream()
                .map(order -> {
                    switch (order.getProperty()) {
                        case "userId":
                            return "USER_ID " + order.getDirection().name();
                        case "empId":
                            return "EMP_ID " + order.getDirection().name();
                        case "empName":
                            return "EMP_NAME " + order.getDirection().name();
                        case "empSurname":
                            return "EMP_SURNAME " + order.getDirection().name();
                        case "role":
                            return "ROLE " + order.getDirection().name();
                        default:
                            throw new IllegalArgumentException("Invalid sort field: " + order.getProperty());
                    }
                }).collect(Collectors.joining(", "))
                : "USER_ID ASC";

        baseSql += " ORDER BY " + sortClause + " OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

        params.add(pageable.getPageNumber() * pageable.getPageSize());
        params.add(pageable.getPageSize());

        List<TwcUsers> twcUsersList = new ArrayList<>();

        try {
            twcUsersList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(TwcUsers.class),
                    params.toArray());
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        String countSql = "SELECT COUNT(*) FROM CM_TWC_USERS ";

        if (search != null && !search.trim().isEmpty()) {
            countSql += "WHERE EMP_ID LIKE ? "
                    + "OR EMP_NAME LIKE ? "
                    + "OR EMP_SURNAME LIKE ? "
                    + "OR ROLE LIKE ? ";
        }

        int total = jdbcTemplate.queryForObject(countSql, Integer.class,
                params.subList(0, params.size() - 2).toArray());

        return new PageImpl<>(twcUsersList, pageable, total);
    }

    @Override
    public TwcUsers findUserByEmpIdAndFlagDel(String empId, Integer flagDel) {
        String baseSql = "SELECT * "
                + "FROM [CM_TWC_USERS] "
                + "WHERE [EMP_ID] = ? AND [FLAG_DEL] = ? ";

        TwcUsers empUser = new TwcUsers();

        try {
            empUser = jdbcTemplate.queryForObject(baseSql, new BeanPropertyRowMapper<>(TwcUsers.class),
                    new Object[] {
                            empId, flagDel
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return empUser;
    }

}
