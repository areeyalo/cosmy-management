package com.business.cosmy.repositories.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.repositories.jdbc.ProductGroupCodeRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class ProductGroupCodeRepositoryJdbcImpl implements ProductGroupCodeRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public ProductGroupCodeRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public int updateProductCodeByBusiness(String busName, Integer productTypeId, String whereProductCode) {
        String sql = "UPDATE [dbo].[CM_MAS_PRODGRP_CODE] "
                + "SET [BUS_NAME] = ?, "
                + "[PRODUCT_TYPE_ID] = ? "
                + "WHERE [PRODGRP_CODE] IN (" + whereProductCode + ")";

        try {
            return jdbcTemplate.update(sql, busName, productTypeId);
        } catch (Exception e) {
            System.out.println("Error updating [BUS_NAME] & [PRODCUT_TYPE_ID] : " + e.getMessage());
            return 0;
        }
    }

    @Override
    public int clearProductCodeByBusiness(String busName) {
        String sql = "UPDATE [dbo].[CM_MAS_PRODGRP_CODE] "
                + "SET [BUS_NAME] = 0, "
                + "[PRODUCT_TYPE_ID] = 0 "
                + "WHERE [BUS_NAME] = ?";

        try {
            return jdbcTemplate.update(sql, busName);
        } catch (Exception e) {
            System.out.println("Error clear [BUS_NAME] & [PRODCUT_TYPE_ID] : " + e.getMessage());
            return 0;
        }
    }

}
