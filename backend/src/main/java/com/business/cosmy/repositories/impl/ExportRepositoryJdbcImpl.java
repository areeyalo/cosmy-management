package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import com.business.cosmy.dto.OrderExportExcelDTO;
import com.business.cosmy.repositories.jdbc.ExportRepositoryJdbc;
import jakarta.transaction.Transactional;

@Transactional
@Repository
public class ExportRepositoryJdbcImpl implements ExportRepositoryJdbc {

    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public ExportRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public List<OrderExportExcelDTO> fineByOrderNo(String startDate, String endDate,
            String search, int pageNo, int rowsPerPage) {
        List<OrderExportExcelDTO> orderList = new ArrayList<>();

        try {
            String sql;
            Object[] params;
            int offset = pageNo * rowsPerPage;

            sql = """
                                                        		WITH numberedrows AS (
                                                            SELECT
                                                                dd.ORDER_NO AS orderno,
                                                                h.SALES_ORDER_NO AS sales_number,
                                                                ISNULL(LEFT(d.MATERIAL, 6), '-') AS style,
                                                                dd.REQ_QTY AS req_qty,
                                                                d.CUM_CF_QTY AS cf_qty,
                                                                FORMAT(h.BILLING_DATE, 'dd/MM/yyyy') AS billing_date,
                                                                h.BILLING_NO AS billing_no,
                                                                h.DISCOUNT_RATE AS discount_rate,
                                          	                CAST(
                                                        			ROUND(
                                                        				CASE
                                                        					WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0
                                                        					ELSE (d.NET_VALUE  + d.TAX_AMOUNT)
                                                        				END,
                                                        			0) AS DECIMAL(18, 2)
                                                        		) AS price_incvat,
                                                                       CAST(
                                                                CASE
                                                                    WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0
                                                                    ELSE d.NET_VALUE
                                                                END AS DECIMAL(18, 2)
                                                            ) AS price_excvat,
                                                              CAST(
                                                               CASE
                                                                   WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0
                                                                   ELSE d.SUB_TOTAL
                                                               END AS DECIMAL(18, 2)
                                                           ) AS amount_excvat,
                                          	 	           ROUND(d.SUB_TOTAL * 1.07, 3)  AS amount_incvat

                                                            FROM cm_sap_sales_order_d d
                                                            INNER JOIN cmy_demand_order_d dd ON d.order_no = dd.order_no
                                                            INNER JOIN cm_sap_sales_order_h h ON d.ORDER_NO = h.ORDER_NO AND d.SALES_NUMBER = h.SALES_ORDER_NO

                                                            INNER JOIN cmy_demand_order_h dh ON dd.ORDER_NO = dh.ORDER_NO
                                                            WHERE LEFT(d.MATERIAL, 10) = dd.STYLE + dd.CUP_SAP + dd.SIZE_SAP + dd.COLOR
                                                                AND dh.STEP_ID >= 50
                                                                AND dh.STEP_ID != 99
                                                               AND CONVERT(DATE, h.BILLING_DATE) BETWEEN ? AND ?
                                                               AND d.ORDER_NO LIKE ?
                                                            GROUP BY
                                                                dd.ORDER_NO, d.SALES_NUMBER, LEFT(d.MATERIAL, 6),
                                                                dd.REQ_QTY,  d.CUM_CF_QTY, dd.ORDER_AMT_EXCVAT,
                                                                dd.PRICE_EXCVAT, d.REF_ID, h.BILLING_DATE, h.TOT_QTY, h.BILLING_NO,
                                                                h.DISCOUNT_RATE, dd.PRICE_EXCVAT,d.MATERIAL, h.TOT_AMOUNT, d.SUB_TOTAL,d.TAX_AMOUNT,NET_VALUE,h.BILLING_NO,h.DISCOUNT_RATE,h.SALES_ORDER_NO

                                                        )

                                                           SELECT
                                          	orderno,
                                              sales_number,
                                          	MIN(billing_date) AS billing_date,
                                          	billing_no,
                                          	discount_rate,
                                          	style,
                                          	SUM(cf_qty) AS total_cf_qty,
                                          	SUM(price_excvat) AS total_price_excvat,
                                          	SUM(price_incvat) AS total_price_incvat,
                                            SUM(amount_excvat) AS amount_excvat,
                                          	CAST(ROUND(SUM(amount_incvat), 2) AS DECIMAL(18,2)) AS amount_incvat,
                                          	CAST(ROUND(SUM(amount_incvat * 10 / 100), 2) AS DECIMAL(18,2)) AS predisc10


                                          FROM numberedrows
                                          GROUP BY
                                          	orderno,
                                              sales_number,
                                          	billing_no,
                                          	discount_rate,
                                          	style
                                           ORDER BY billing_date ASC
                                                        		  OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
                                                        		""";
            params = new Object[] { startDate, endDate, "%" + search.trim() + "%", offset, rowsPerPage };

            orderList = jdbcTemplate.query(
                    sql,
                    params,
                    new BeanPropertyRowMapper<>(OrderExportExcelDTO.class));

        } catch (DataAccessException e) {
            System.out.println("Error querying packing list: " + e.getMessage());
        }

        return orderList;
    }

    @Override
    public long countItems(String startDate, String endDate, String search) {

        String checkOrderNoSql = """
                    SELECT COUNT(1)
                    FROM CM_SAP_SALES_ORDER_D
                    WHERE ORDER_NO LIKE ?
                """;

        boolean isSearchOrderNo = false;
        if (search != null && !search.trim().isEmpty()) {
            Integer count = jdbcTemplate.queryForObject(
                    checkOrderNoSql,
                    new Object[] { "%" + search.trim() + "%" },
                    Integer.class);
            isSearchOrderNo = count != null && count > 0;

        }

        String sql;
        Object[] params;

        sql = """
                 WITH numberedrows AS (
                    SELECT
                        dd.ORDER_NO AS orderno,
                        h.SALES_ORDER_NO AS sales_number,
                        ISNULL(LEFT(d.MATERIAL, 6), '-') AS style,
                        dd.REQ_QTY AS req_qty,
                        d.CUM_CF_QTY AS cf_qty,
                        FORMAT(h.BILLING_DATE, 'dd/MM/yyyy') AS billing_date,
                        h.BILLING_NO AS billing_no,
                        h.DISCOUNT_RATE AS discount_rate,
                        CAST(
                            ROUND(
                                CASE
                                    WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0
                                    ELSE (d.NET_VALUE + d.TAX_AMOUNT)
                                END,
                            0) AS DECIMAL(18, 2)
                        ) AS price_incvat,
                        CAST(
                            ROUND(
                                CASE
                                    WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0
                                    ELSE (d.NET_VALUE)
                                END,
                            2) AS DECIMAL(18, 2)
                        ) AS price_excvat,
                        CAST(
                            ROUND(
                                CASE
                                    WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0
                                    ELSE (d.SUB_TOTAL )
                                END,
                            2) AS DECIMAL(18, 2)
                        ) AS amount_excvat,
                        ROUND(d.SUB_TOTAL * 1.07, 3)  AS amount_incvat

                    FROM cm_sap_sales_order_d d
                    INNER JOIN cmy_demand_order_d dd ON d.order_no = dd.order_no
                    INNER JOIN cm_sap_sales_order_h h ON d.ORDER_NO = h.ORDER_NO AND d.SALES_NUMBER = h.SALES_ORDER_NO
                    INNER JOIN cmy_demand_order_h dh ON dd.ORDER_NO = dh.ORDER_NO
                    WHERE LEFT(d.MATERIAL, 10) = dd.STYLE + dd.CUP_SAP + dd.SIZE_SAP + dd.COLOR
                      AND dh.STEP_ID >= 50
                      AND dh.STEP_ID != 99
                      AND CONVERT(DATE, h.BILLING_DATE) BETWEEN ? AND ?
                      AND d.ORDER_NO LIKE ?
                    GROUP BY
                        dd.ORDER_NO,h.SALES_ORDER_NO, LEFT(d.MATERIAL, 6),
                        dd.REQ_QTY, d.CUM_CF_QTY, dd.ORDER_AMT_EXCVAT,
                        dd.PRICE_EXCVAT, d.REF_ID, h.BILLING_DATE, h.TOT_QTY, h.BILLING_NO,
                        h.DISCOUNT_RATE, dd.PRICE_EXCVAT, d.MATERIAL, h.TOT_AMOUNT,
                        d.SUB_TOTAL, d.TAX_AMOUNT, NET_VALUE, h.BILLING_NO,
                        h.DISCOUNT_RATE
                ),
                summary AS (
                    SELECT
                        orderno,
                        sales_number,
                        MIN(billing_date) AS billing_date,
                        billing_no,
                        discount_rate,
                        style,
                        SUM(cf_qty) AS total_cf_qty,
                        SUM(price_excvat) AS total_price_excvat,
                        SUM(price_incvat) AS total_price_incvat,
                        SUM(amount_excvat) AS amount_excvat,
                        CAST(ROUND(SUM(amount_incvat), 2) AS DECIMAL(18,2)) AS amount_incvat,
                        CAST(ROUND(SUM(amount_incvat * 10 / 100), 2) AS DECIMAL(18,2)) AS predisc10
                    FROM numberedrows
                    GROUP BY
                        orderno,
                        sales_number,
                        billing_no,
                        discount_rate,
                        style
                )
                SELECT COUNT(*)
                FROM summary;


                                                                    """;

        params = new Object[] { startDate, endDate, "%" + (search != null ? search.trim() : "") + "%" };

        try {
            return jdbcTemplate.queryForObject(sql, params, Long.class);
        } catch (Exception e) {
            System.out.println("Error counting packing items: " + e.getMessage());
            return 0;
        }
    }
}
