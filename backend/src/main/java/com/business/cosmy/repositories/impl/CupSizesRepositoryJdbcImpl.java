package com.business.cosmy.repositories.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.MinMaxPrice;
import com.business.cosmy.repositories.jdbc.CupSizesRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class CupSizesRepositoryJdbcImpl implements CupSizesRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public CupSizesRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;

    }

    @Override
    public MinMaxPrice findMinMaxPriceByProductId(int productId) {
        MinMaxPrice price = new MinMaxPrice();

        String sSql = "SELECT CASE WHEN MIN([PRICE]) IS NULL THEN 0 ELSE MIN([PRICE]) END AS MIN_PRICE, "
                + "CASE WHEN MAX(PRICE) IS NULL THEN 0 ELSE MAX(PRICE) END AS MAX_PRICE "
                + "FROM [dbo].[CM_MAS_CUP_SIZES] "
                + "WHERE PRODUCT_ID = ? ";

        try {
            price = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(MinMaxPrice.class),
                    new Object[] {
                            productId
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return price;
    }

}
