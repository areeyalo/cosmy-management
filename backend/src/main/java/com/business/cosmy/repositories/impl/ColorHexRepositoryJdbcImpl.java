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

import com.business.cosmy.dto.ColorHexDTO;
import com.business.cosmy.repositories.jdbc.ColorHexRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class ColorHexRepositoryJdbcImpl implements ColorHexRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public ColorHexRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Page<ColorHexDTO> findAll(Pageable pageable, String search) {
        String baseSql = "SELECT COLOR_ID, COLOR_GROUP, COLOR_NAME_TH, COLOR_NAME_EN, COLOR_CODE, COLOR_CODE_HEX, IS_ISO, FLAG_DEL "
                + "FROM CM_MAS_COLOR_HEX ";

        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            baseSql += "WHERE LOWER(COLOR_GROUP) LIKE ? "
                    + "OR LOWER(COLOR_NAME_TH) LIKE ? "
                    + "OR LOWER(COLOR_NAME_EN) LIKE ? "
                    + "OR LOWER(COLOR_CODE) LIKE ? "
                    + "OR LOWER(COLOR_CODE_HEX) LIKE ? ";

            String searchPattern = "%" + search.toLowerCase() + "%";
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
        }

        // Ensure sorting by customerId by default
        String sortClause = pageable.getSort().isSorted() ? pageable.getSort().stream()
                .map(order -> {
                    switch (order.getProperty()) {
                        case "colorId":
                            return "COLOR_ID " + order.getDirection().name();
                        case "colorGroup":
                            return "COLOR_GROUP " + order.getDirection().name();
                        case "colorNameTh":
                            return "COLOR_NAME_TH " + order.getDirection().name();
                        case "colorNameEn":
                            return "COLOR_NAME_EN " + order.getDirection().name();
                        case "colorCode":
                            return "COLOR_CODE " + order.getDirection().name();
                        case "colorCodeHex":
                            return "COLOR_CODE_HEX " + order.getDirection().name();
                        default:
                            throw new IllegalArgumentException("Invalid sort field: " + order.getProperty());
                    }
                }).collect(Collectors.joining(", "))
                : "COLOR_ID ASC";

        baseSql += " ORDER BY " + sortClause + " OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

        params.add(pageable.getPageNumber() * pageable.getPageSize());
        params.add(pageable.getPageSize());

        List<ColorHexDTO> colorHexList = new ArrayList<>();

        try {
            colorHexList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(ColorHexDTO.class),
                    params.toArray());
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        String countSql = "SELECT COUNT(*) FROM CM_MAS_COLOR_HEX ";

        if (search != null && !search.trim().isEmpty()) {
            countSql += "WHERE LOWER(COLOR_GROUP) LIKE ? "
                    + "OR LOWER(COLOR_NAME_TH) LIKE ? "
                    + "OR LOWER(COLOR_NAME_EN) LIKE ? "
                    + "OR LOWER(COLOR_CODE) LIKE ? "
                    + "OR LOWER(COLOR_CODE_HEX) LIKE ? ";
        }

        int total = jdbcTemplate.queryForObject(countSql, Integer.class,
                params.subList(0, params.size() - 2).toArray());

        return new PageImpl<>(colorHexList, pageable, total);
    }

    @Override
    public ColorHexDTO findByColorId(Integer colorId) {
        String sSql = "SELECT COLOR_ID, COLOR_GROUP, COLOR_NAME_TH, COLOR_NAME_EN, COLOR_CODE, COLOR_CODE_HEX, IS_ISO, FLAG_DEL "
                + "FROM CM_MAS_COLOR_HEX "
                + "WHERE COLOR_ID = ? ";

        ColorHexDTO colorHex = new ColorHexDTO();

        try {
            colorHex = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(ColorHexDTO.class),
                    new Object[] {
                            colorId
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return colorHex;
    }

    @Override
    public ColorHexDTO findByColorCodeHex(String colorCodeHex) {
        String sSql = "SELECT COLOR_ID, COLOR_GROUP, COLOR_NAME_TH, COLOR_NAME_EN, COLOR_CODE, COLOR_CODE_HEX, IS_ISO, FLAG_DEL "
                + "FROM CM_MAS_COLOR_HEX "
                + "WHERE COLOR_CODE_HEX = ? ";

        ColorHexDTO colorHex = new ColorHexDTO();

        try {
            colorHex = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(ColorHexDTO.class),
                    new Object[] {
                            colorCodeHex
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return colorHex;
    }

}
