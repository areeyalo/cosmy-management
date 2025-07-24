package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import com.business.cosmy.entity.SapSalesOrderH;
import com.business.cosmy.repositories.jdbc.SapSalesOrderRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class SapSalesOrderRepositoryJdbcImpl implements SapSalesOrderRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public SapSalesOrderRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public int updateDeliveryBilling(String orderNo, String sales, String delivery, String billing) {

        String sql = "UPDATE [CM_SAP_SALES_ORDER_H] "
                + "SET [DELIVERY_NO] = ?, "
                + "[DELIVERY_DATE] = GETDATE(), "
                + "[BILLING_NO] = ?, "
                + "[BILLING_DATE] = GETDATE() "
                + "WHERE REF_ID = ? AND SALES_ORDER_NO = ?";

        List<Object> params = new ArrayList<>();
        params.add(delivery);
        params.add(billing);
        params.add(orderNo);
        params.add(sales);

        try {
            return jdbcTemplate.update(sql, params.toArray());
        } catch (Exception e) {
            System.out.println("Error updating CM_SAP_SALES_ORDER_H : " + e.getMessage());
            return 0;
        }
    }

    @Override
    public SapSalesOrderH findSalesDataByRefIdAndDiscountRate(String refId, Integer discountRate) {
        String sSql = "SELECT * FROM [CM_SAP_SALES_ORDER_H] "
                + "WHERE [REF_ID] = ? AND [DISCOUNT_RATE] = ? ";

        SapSalesOrderH sales = new SapSalesOrderH();

        try {
            sales = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(SapSalesOrderH.class),
                    new Object[] {
                            refId, discountRate
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return sales;
    }

    @Override
    public List<SapSalesOrderH> findOrderDataForGetDocFlow(String orderNo) {
        String sSql = "SELECT * FROM [CM_SAP_SALES_ORDER_H] "
                + "WHERE [ORDER_NO] = ? "
                + "ORDER BY DISCOUNT_RATE ASC";

        List<SapSalesOrderH> response = new ArrayList<>();
        try {
            response = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<SapSalesOrderH>(SapSalesOrderH.class),
                    new Object[] {
                            orderNo
                    });
            System.out.println(response);
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return response;
    }

    @Override
    public int checkSalesDataExist(String orderNo, String refId, String salesNo) {
        String sql = "SELECT COUNT(*) AS check_data FROM [dbo].[CM_SAP_SALES_ORDER_H] "
                + "WHERE ORDER_NO = ? AND REF_ID = ? AND SALES_ORDER_NO = ? ";
        try {
            return jdbcTemplate.queryForObject(sql, Integer.class, orderNo, refId, salesNo);
        } catch (DataAccessException e) {
            System.out.println(e);
            return 0;
        }
    }

}
