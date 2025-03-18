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

import com.business.cosmy.dto.ProductDTO;
import com.business.cosmy.entity.Product;
import com.business.cosmy.repositories.jdbc.ProductRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class ProductRepositoryJdbcImpl implements ProductRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public ProductRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Page<ProductDTO> findAll(Pageable pageable, String search) {
        String baseSql = " SELECT [PRODUCT_ID], [PRODUCT_NAME], [PRODUCT_DESC], [MIN_PRICE], [MAX_PRICE],"
                + " [CURRENCY], [CURRENCY_CODE], [PRODUCT_TYPE_ID], [BUILDING], [FLOOR],"
                + " [CREATED_ON], [CREATED_BY], [CHANGED_ON], [CHANGED_BY], [FLAG_DEL] "
                + " FROM [dbo].[CM_MAS_PRODUCTS]";

        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            baseSql += " WHERE PRODUCT_ID LIKE ? "
                    + "OR PRODUCT_NAME LIKE ? "
                    + "OR PRODUCT_DESC LIKE ? ";

            String searchPattern = "%" + search + "%";
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
        }

        // Ensure sorting by customerId by default
        String sortClause = pageable.getSort().isSorted() ? pageable.getSort().stream()
                .map(order -> {
                    switch (order.getProperty()) {
                        case "productId":
                            return "PRODUCT_ID " + order.getDirection().name();
                        case "productName":
                            return "PRODUCT_NAME " + order.getDirection().name();
                        default:
                            throw new IllegalArgumentException("Invalid sort field: " + order.getProperty());
                    }
                }).collect(Collectors.joining(", "))
                : "PRODUCT_ID ASC";

        baseSql += " ORDER BY " + sortClause + " OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

        params.add(pageable.getPageNumber() * pageable.getPageSize());
        params.add(pageable.getPageSize());

        List<ProductDTO> ptoductList = new ArrayList<>();

        try {
            ptoductList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(ProductDTO.class),
                    params.toArray());
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        String countSql = "SELECT COUNT(*) "
                + " FROM [dbo].[CM_MAS_PRODUCTS]";

        if (search != null && !search.trim().isEmpty()) {
            countSql += " WHERE PRODUCT_ID LIKE ? "
                    + "OR PRODUCT_NAME LIKE ? "
                    + "OR PRODUCT_DESC LIKE ? ";
        }

        int total = jdbcTemplate.queryForObject(countSql, Integer.class,
                params.subList(0, params.size() - 2).toArray());

        return new PageImpl<>(ptoductList, pageable, total);
    }

    @Override
    public List<Product> findAllSortByProductName() {
        String baseSql = " SELECT [PRODUCT_ID], [PRODUCT_NAME], [PRODUCT_DESC], [MIN_PRICE], [MAX_PRICE],"
                + " [CURRENCY], [CURRENCY_CODE], [PRODUCT_TYPE_ID], [BUILDING], [FLOOR],"
                + " [CREATED_ON], [CREATED_BY], [CHANGED_ON], [CHANGED_BY], [FLAG_DEL] "
                + " FROM [dbo].[CM_MAS_PRODUCTS] "
                + " ORDER BY [PRODUCT_NAME] ASC";

        List<Product> ptoductList = new ArrayList<>();

        try {
            ptoductList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Product.class));
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return ptoductList;
    }
}
