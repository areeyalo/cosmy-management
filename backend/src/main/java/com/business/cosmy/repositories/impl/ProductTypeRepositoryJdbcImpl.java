package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.entity.ProductType;
import com.business.cosmy.repositories.jdbc.ProductTypeRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class ProductTypeRepositoryJdbcImpl implements ProductTypeRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public ProductTypeRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public List<ProductType> findAllActive() {
        String baseSql = " SELECT [PRODUCT_TYPE_ID],[PRODUCT_TYPE_NAME],[PRODUCT_TYPE_DESC],"
                + " [SORT],[FLAG_DEL],[ISCal_DSICOUNT_RATE] "
                + " FROM [dbo].[CM_MAS_PRODUCT_TYPE] "
                + " WHERE [FLAG_DEL] = 0 "
                + " ORDER BY  [PRODUCT_TYPE_ID] ASC";

        List<ProductType> productTypeList = new ArrayList<>();

        try {
            productTypeList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(ProductType.class));
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return productTypeList;
    }

}
