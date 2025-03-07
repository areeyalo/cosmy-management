package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.BusColorsResponse;
import com.business.cosmy.repositories.jdbc.BusColorsRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class BusColorsRepositoryJdbcImpl implements BusColorsRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public BusColorsRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public List<BusColorsResponse> findAllBusColorByBusId(int busId) {
        String sSql = "SELECT [BUS_COLOR_ID], bc.[BUS_ID], [BUS_NAME], bc.[COLOR_ID], [COLOR_CODE], [COLOR_CODE_HEX], bc.[FLAG_DEL] "
                + "FROM [dbo].[CM_MAS_BUS_COLORS] AS bc "
                + "INNER JOIN [dbo].[CM_MAS_BUSINESS] AS mb "
                + "ON bc.[BUS_ID] = mb.BUS_ID AND mb.FLAG_DEL = 0 "
                + "INNER JOIN [dbo].[CM_MAS_COLOR_HEX] AS mc "
                + "ON bc.[COLOR_ID] = mc.[COLOR_ID] AND mc.FLAG_DEL = 0 "
                + "WHERE bc.[BUS_ID] = ? AND  bc.[FLAG_DEL] =0 ";

        List<BusColorsResponse> colorList = new ArrayList<>();

        try {
            colorList = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(BusColorsResponse.class),
                    new Object[] {
                            busId
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return colorList;
    }

}
