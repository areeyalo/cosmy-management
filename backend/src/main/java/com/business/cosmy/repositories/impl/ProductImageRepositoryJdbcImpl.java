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
import com.business.cosmy.dto.ProductImageDTO;
import com.business.cosmy.entity.ProductImage;
import com.business.cosmy.repositories.jdbc.ProductImageRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class ProductImageRepositoryJdbcImpl implements ProductImageRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public ProductImageRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Page<ProductImageDTO> findAll(Pageable pageable, String search) {
        String baseSql = " SELECT IMAGE_ID,PI.PRODUCT_ID,MP.PRODUCT_NAME,IMAGE_NO,[FILE_NAME],FILE_PATH,PI.FLAG_DEL,IMAGE_HEAD,COLOR_CODE,HEX_COLOR_CODE "
                + " FROM CM_PRODUCT_IMAGES AS PI"
                + " INNER JOIN CM_MAS_PRODUCTS AS MP"
                + " ON PI.PRODUCT_ID = MP.PRODUCT_ID AND MP.FLAG_DEL = 0 AND IMAGE_HEAD = 1";

        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            baseSql += " WHERE PI.PRODUCT_ID LIKE ? "
                    + "OR MP.PRODUCT_NAME LIKE ? "
                    + "OR [FILE_NAME] LIKE ? "
                    + "OR COLOR_CODE LIKE ? ";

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
                        case "productId":
                            return "PI.PRODUCT_ID " + order.getDirection().name();
                        case "imageId":
                            return "IMAGE_ID " + order.getDirection().name();
                        default:
                            throw new IllegalArgumentException("Invalid sort field: " + order.getProperty());
                    }
                }).collect(Collectors.joining(", "))
                : "PI.PRODUCT_ID ASC";

        baseSql += " ORDER BY " + sortClause + " OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

        params.add(pageable.getPageNumber() * pageable.getPageSize());
        params.add(pageable.getPageSize());

        List<ProductImageDTO> imageList = new ArrayList<>();

        try {
            imageList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(ProductImageDTO.class),
                    params.toArray());
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        String countSql = "SELECT COUNT(*) "
                + " FROM CM_PRODUCT_IMAGES AS PI"
                + " INNER JOIN CM_MAS_PRODUCTS AS MP"
                + " ON PI.PRODUCT_ID = MP.PRODUCT_ID AND MP.FLAG_DEL = 0  AND IMAGE_HEAD = 1";

        if (search != null && !search.trim().isEmpty()) {
            countSql += " WHERE PI.PRODUCT_ID LIKE ? "
                    + "OR MP.PRODUCT_NAME LIKE ? "
                    + "OR [FILE_NAME] LIKE ? "
                    + "OR COLOR_CODE LIKE ? ";
        }

        int total = jdbcTemplate.queryForObject(countSql, Integer.class,
                params.subList(0, params.size() - 2).toArray());

        return new PageImpl<>(imageList, pageable, total);
    }

    @Override
    public ProductImageDTO findByProductId(Integer productId) {
        String sSql = "SELECT IMAGE_ID, PRODUCT_ID, IMAGE_NO, FILE_NAME, FILE_PATH, FLAG_DEL, IMAGE_HEAD, COLOR_CODE, HEX_COLOR_CODE "
                + "FROM CM_PRODUCT_IMAGES "
                + "WHERE PRODUCT_ID = ? ";

        ProductImageDTO images = new ProductImageDTO();

        try {
            images = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(ProductImageDTO.class),
                    new Object[] {
                            productId
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return images;
    }

    @Override
    public List<ProductImageDTO> findListNoHeadByProductIdColorCode(Long productId, String colorCode) {
        String sSql = "SELECT IMAGE_ID, PRODUCT_ID, IMAGE_NO, FILE_NAME, FILE_PATH, FLAG_DEL, IMAGE_HEAD, COLOR_CODE, HEX_COLOR_CODE "
                + "FROM CM_PRODUCT_IMAGES "
                + "WHERE PRODUCT_ID = ? AND COLOR_CODE = ? AND IMAGE_HEAD != 1 ";

        List<ProductImageDTO> imageList = new ArrayList<>();

        try {
            imageList = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(ProductImageDTO.class),
                    new Object[] {
                            productId, colorCode
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return imageList;
    }

    @Override
    public ProductImageDTO findImageHeadByProductId(Integer productId) {
        String sSql = "SELECT TOP 1 IMAGE_ID, PRODUCT_ID, IMAGE_NO, FILE_NAME, FILE_PATH, FLAG_DEL, IMAGE_HEAD, COLOR_CODE, HEX_COLOR_CODE "
                + "FROM CM_PRODUCT_IMAGES "
                + "WHERE PRODUCT_ID = ? AND IMAGE_HEAD = 1 "
                + "AND FILE_PATH NOT LIKE '%noimage%'";

        ProductImageDTO images = new ProductImageDTO();

        try {
            images = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(ProductImageDTO.class),
                    new Object[] {
                            productId
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return images;
    }

    @Override
    public ProductImage findImageHeadByProductIdColorCode(Integer productId, String colorCode) {
        String sSql = "SELECT IMAGE_ID, PRODUCT_ID, IMAGE_NO, FILE_NAME, FILE_PATH, FLAG_DEL, IMAGE_HEAD, COLOR_CODE, HEX_COLOR_CODE "
                + "FROM CM_PRODUCT_IMAGES "
                + "WHERE PRODUCT_ID = ? AND COLOR_CODE = ? AND IMAGE_HEAD = 1 ";

        ProductImage images = new ProductImage();

        try {
            images = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(ProductImage.class),
                    new Object[] {
                            productId, colorCode
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return images;
    }

    @Override
    public int findMaxImageNoByProductIdColorCode(Integer productId, String colorCode) {
        String countSql = "SELECT MAX([IMAGE_NO]) FROM [CM_PRODUCT_IMAGES] ";

        if (productId != null && !colorCode.trim().isEmpty()) {
            countSql += " WHERE PRODUCT_ID = ? "
                    + "AND COLOR_CODE = ? ";
        }
        countSql += "GROUP BY PRODUCT_ID, COLOR_CODE";

        int maxValue = 0;
        try {
            maxValue = jdbcTemplate.queryForObject(countSql, Integer.class,
                    new Object[] {
                            productId.longValue(), colorCode
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        return maxValue;
    }

    @Override
    public int updateImageHead(Integer imageHead, Long imageId, String empId) {
        String sql = "UPDATE [CM_PRODUCT_IMAGES] "
                + "SET [IMAGE_HEAD] = ?, "
                + "[CHANGED_BY] = ?, "
                + "[CHANGED_ON] = GETDATE() "
                + "WHERE [IMAGE_ID] = ?";

        try {
            return jdbcTemplate.update(sql, imageHead, empId, imageId);
        } catch (Exception e) {
            System.out.println("Error updating Image Head : " + e.getMessage());
            return 0;
        }
    }

    @Override
    public int deleteProductImageByProductIdColorCode(Integer productId, String colorCode) {

        String sql = "DELETE FROM dbo.[CM_PRODUCT_IMAGES] "
                + " WHERE PRODUCT_ID = ? "
                + " AND COLOR_CODE = ? ";

        return jdbcTemplate.update(sql, productId, colorCode);
    }

}
