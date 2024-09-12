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

import com.business.cosmy.dto.CustomerDTO;
import com.business.cosmy.repositories.jdbc.CustomerRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class CustomerRepositoryJdbcImpl implements CustomerRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public CustomerRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Page<CustomerDTO> findAll(Pageable pageable, String search) {
        String baseSql = "SELECT C.CUSTOMER_ID, C.USERNAME, C.PASSWORD, C.[ROLE], C.EMAIL, "
                + "C.COMPANY_CODE, CM1.COMPANY_NAME AS COMPANY_NAME, CP.CUST_NAME, CP.CUST_SURNAME, "
                + "C.FLAG_DEL, CP.COMPANY_CODE_MEMBER, "
                + "CASE WHEN CP.COMPANY_CODE_MEMBER IS NOT NULL THEN CM2.COMPANY_NAME "
                + "ELSE NULL END AS COMPANY_CODE_MEMBER_NAME, CP.PHONE_NO, CP.LOCATION, CP.DISTRICT, CP.PROVINCE, CP.POSTCODE "
                + "FROM CM_MAS_CUSTOMERS C "
                + "INNER JOIN CM_MAS_CUSTOMER_PROFILES CP ON CP.CUST_ID = C.CUSTOMER_ID "
                + "LEFT JOIN CM_MAS_COMPANY CM1 ON CM1.COMPANY_CODE = C.COMPANY_CODE "
                + "LEFT JOIN CM_MAS_COMPANY CM2 ON CM2.COMPANY_CODE = CP.COMPANY_CODE_MEMBER ";

        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            baseSql += "WHERE (C.CUSTOMER_ID LIKE ? "
                    + "OR CP.CUST_NAME LIKE ? "
                    + "OR CP.CUST_SURNAME LIKE ? "
                    + "OR C.EMAIL LIKE ? "
                    + "OR CM1.COMPANY_NAME LIKE ? "
                    + "OR C.COMPANY_CODE LIKE ? "
                    + "OR C.[ROLE] LIKE ?) ";

            String searchPattern = "%" + search + "%";
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
        }

        // Sorting logic remains the same...
        String sortClause = pageable.getSort().isSorted() ? pageable.getSort().stream()
                .map(order -> {
                    switch (order.getProperty()) {
                        case "customerId":
                            return "C.CUSTOMER_ID " + order.getDirection().name();
                        case "custName":
                            return "CP.CUST_NAME " + order.getDirection().name();
                        case "custSurname":
                            return "CP.CUST_SURNAME " + order.getDirection().name();
                        case "email":
                            return "C.EMAIL " + order.getDirection().name();
                        case "companyName":
                            return "CM1.COMPANY_NAME " + order.getDirection().name();
                        case "companyCode":
                            return "C.COMPANY_CODE " + order.getDirection().name();
                        case "role":
                            return "C.[ROLE] " + order.getDirection().name();
                        default:
                            throw new IllegalArgumentException("Invalid sort field: " + order.getProperty());
                    }
                }).collect(Collectors.joining(", "))
                : "C.CUSTOMER_ID ASC";

        baseSql += " ORDER BY " + sortClause + " OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

        // Pagination parameters (offset and limit)
        params.add(pageable.getPageNumber() * pageable.getPageSize());
        params.add(pageable.getPageSize());

        List<CustomerDTO> customerList = new ArrayList<>();

        try {
            customerList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(CustomerDTO.class),
                    params.toArray());
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        // Count query logic remains the same...
        String countSql = "SELECT COUNT(*) FROM CM_MAS_CUSTOMERS C "
                + "INNER JOIN CM_MAS_CUSTOMER_PROFILES CP ON CP.CUST_ID = C.CUSTOMER_ID "
                + "LEFT JOIN CM_MAS_COMPANY CM1 ON CM1.COMPANY_CODE = C.COMPANY_CODE "
                + "LEFT JOIN CM_MAS_COMPANY CM2 ON CM2.COMPANY_CODE = CP.COMPANY_CODE_MEMBER ";

        if (search != null && !search.trim().isEmpty()) {
            countSql += "WHERE CP.COMPANY_CODE_MEMBER IS NOT NULL OR C.COMPANY_CODE IS NOT NULL "
                    + "AND (C.CUSTOMER_ID LIKE ? "
                    + "OR CP.CUST_NAME LIKE ? "
                    + "OR CP.CUST_SURNAME LIKE ? "
                    + "OR C.EMAIL LIKE ? "
                    + "OR CM1.COMPANY_NAME LIKE ? "
                    + "OR C.COMPANY_CODE LIKE ? "
                    + "OR C.[ROLE] LIKE ?) ";
        }

        int total = jdbcTemplate.queryForObject(countSql, Integer.class,
                params.subList(0, params.size() - 2).toArray());

        return new PageImpl<>(customerList, pageable, total);
    }

    @Override
    public CustomerDTO findByCustId(Integer custId) {
        String sSql = "SELECT C.CUSTOMER_ID, C.USERNAME, C.PASSWORD, C.[ROLE], C.EMAIL, "
                + "C.COMPANY_CODE, CM.COMPANY_NAME, CP.CUST_NAME, CP.CUST_SURNAME, C.FLAG_DEL "
                + "FROM CM_MAS_CUSTOMERS C "
                + "INNER JOIN CM_MAS_CUSTOMER_PROFILES CP ON CP.CUST_ID = C.CUSTOMER_ID  "
                + "INNER JOIN CM_MAS_COMPANY CM ON CM.COMPANY_CODE = C.COMPANY_CODE "
                + "WHERE C.CUSTOMER_ID = ? ";

        CustomerDTO customer = new CustomerDTO();

        try {
            customer = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(CustomerDTO.class),
                    new Object[] {
                            custId
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return customer;
    }
}
