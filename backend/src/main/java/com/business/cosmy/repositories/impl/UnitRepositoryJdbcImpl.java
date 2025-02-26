package com.business.cosmy.repositories.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.ProductImageDTO;
import com.business.cosmy.entity.Unit;
import com.business.cosmy.repositories.jdbc.UnitRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class UnitRepositoryJdbcImpl implements UnitRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public UnitRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Unit findOneUnitByNameSign(String currency, String currencyCode) {
        String sSql = "SELECT [UNIT_ID], [UNIT_NAME], [UNIT_SIGN], [CREATED_ON], [FLAG_DEL] "
                + "FROM [dbo].[CM_MAS_UNIT] "
                + "WHERE [UNIT_NAME] = ? AND [UNIT_SIGN] = ? ";

        Unit unit = new Unit();

        try {
            unit = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(Unit.class),
                    new Object[] {
                            currency, currencyCode
                    });
        } catch (DataAccessException e) {
            System.out.println("UnitRepositoryJdbcImpl >> findOneUnitByNameSign : " + e.getMessage());
        }
        return unit;
    }

}
