package com.business.cosmy.repositories.impl;

import java.math.BigInteger;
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

import com.business.cosmy.dto.ColorInactiveDTO;
import com.business.cosmy.dto.ProductColorDTO;
import com.business.cosmy.dto.ProductDTO;
import com.business.cosmy.dto.ResponseDTO;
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
    public Page<ProductDTO> findAll(Pageable pageable, Integer productTypeId, String search) {
        String baseSql = " SELECT [PRODUCT_ID], [PRODUCT_NAME], [PRODUCT_DESC], [PRICE_EXCVAT], [PRICE_INCVAT],"
                + " [CURRENCY], [CURRENCY_CODE], [PRODUCT_TYPE_ID], [BUILDING], [FLOOR],"
                + " [CREATED_ON], [CREATED_BY], [CHANGED_ON], [CHANGED_BY], [FLAG_DEL] "
                + " FROM [dbo].[CM_MAS_PRODUCTS] ";

        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            baseSql += " WHERE ( LOWER(PRODUCT_ID) LIKE ? "
                    + "OR LOWER(PRODUCT_NAME) LIKE ? "
                    + "OR LOWER(PRODUCT_DESC) LIKE ? "
                    + "OR PRODUCT_TYPE_ID IN ( "
                    + "     SELECT PRODUCT_TYPE_ID FROM [dbo].[CM_MAS_PRODUCT_TYPE] "
                    + "     WHERE [PRODUCT_TYPE_NAME] LIKE ? "
                    + " ) "
                    + ")";

            String searchPattern = "%" + search.toLowerCase() + "%";
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);

            if (productTypeId != null) {
                baseSql += " AND PRODUCT_TYPE_ID = ? ";
                params.add(productTypeId);
            }
        } else {
            if (productTypeId != null) {
                baseSql += " WHERE PRODUCT_TYPE_ID = ? ";
                params.add(productTypeId);
            }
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
            countSql += " WHERE (LOWER(PRODUCT_ID) LIKE ? "
                    + "OR LOWER(PRODUCT_NAME) LIKE ? "
                    + "OR LOWER(PRODUCT_DESC) LIKE ? "
                    + "OR PRODUCT_TYPE_ID IN ( "
                    + "     SELECT PRODUCT_TYPE_ID FROM [dbo].[CM_MAS_PRODUCT_TYPE] "
                    + "     WHERE [PRODUCT_TYPE_NAME] LIKE ? "
                    + " ) "
                    + ")";

            if (productTypeId != null) {
                countSql += " AND PRODUCT_TYPE_ID = ? ";

            }
        } else {
            if (productTypeId != null) {
                countSql += " WHERE PRODUCT_TYPE_ID = ? ";
            }
        }

        int total = jdbcTemplate.queryForObject(countSql, Integer.class,
                params.subList(0, params.size() - 2).toArray());

        return new PageImpl<>(ptoductList, pageable, total);
    }

    @Override
    public List<Product> findAllSortByProductName() {
        String baseSql = " SELECT [PRODUCT_ID], [PRODUCT_NAME], [PRODUCT_DESC], [PRICE_EXCVAT], [PRICE_INCVAT],"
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

    // รวม COLOR_CODE_HEX กับ COLOR_INACTIVE ที่มาจาก sku
    @Override
    public List<ProductColorDTO> getProductColors(BigInteger productId) {
        String sSql = "SELECT prods.PRODUCT_ID, SKU.ITEM_COLOR AS COLOR_SAP, CH.COLOR_CODE_HEX, COALESCE(I.INACTIVE, '') AS INACTIVE "
                +
                "FROM CM_ITEM_SKU SKU " +
                "LEFT JOIN CM_MAS_COLOR_HEX CH ON CH.COLOR_CODE = SKU.ITEM_COLOR " +
                "INNER JOIN CM_MAS_PRODUCTS prods ON SKU.ITEM_STYLE = prods.PRODUCT_NAME " +
                "LEFT JOIN CM_MAS_COLOR_INACTIVE I ON I.PRODUCT_ID = prods.PRODUCT_ID AND I.COLOR_CODE = SKU.ITEM_COLOR "
                +
                "WHERE prods.PRODUCT_ID = ? " +
                "GROUP BY prods.PRODUCT_ID, SKU.ITEM_COLOR, CH.COLOR_CODE_HEX, I.INACTIVE ";

        List<ProductColorDTO> response = new ArrayList<>();
        try {
            response = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<ProductColorDTO>(ProductColorDTO.class),
                    new Object[] {
                            productId
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return response;
    }

    @Override
    public List<ColorInactiveDTO> getProductColorFlagDel(BigInteger productId) {
        String sSql = " SELECT V.PRODUCT_NAME, V.COLOR_SAP, I.INACTIVE " +
                "FROM VIEW_PRODUCT_MASTER V " +
                "LEFT JOIN CM_MAS_COLOR_INACTIVE I ON I.PRODUCT_ID = V.PRODUCT_ID " +
                "WHERE V.PRODUCT_ID = ? " +
                "GROUP BY V.PRODUCT_NAME, V.COLOR_SAP, I.INACTIVE ";

        List<ColorInactiveDTO> response = new ArrayList<>();
        try {
            response = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<ColorInactiveDTO>(ColorInactiveDTO.class),
                    new Object[] {
                            productId
                    });
            System.out.println(response);
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return response;
    }

    @Override
    public int updateBuildingFloorByProductId(String building, String floor, String storage, long productId) {
        String sql = "UPDATE [dbo].[CM_MAS_PRODUCTS] "
                + "SET [BUILDING] = ?, "
                + "[FLOOR] = ? , "
                + "[PICK_STORAGE] = ? "
                + "WHERE [PRODUCT_ID] = ?";

        try {
            return jdbcTemplate.update(sql, building, floor, storage, productId);
        } catch (Exception e) {
            System.out.println("Error Updating Building Floor : " + e.getMessage());
            return 0;
        }
    }

    @Override
    public ResponseDTO processUpdatePriceProductByItemStyle(String mat_sku_6) {
        String sSql = "EXEC sp_process_update_price_by_sku ?";

        ResponseDTO response = new ResponseDTO();
        try {
            jdbcTemplate.update(sSql, mat_sku_6);
            response.setMessage("Success");
        } catch (DataAccessException e) {
            System.out.println(e.getMessage());
            response.setMessage("Fail");
        }
        return response;
    }

}
