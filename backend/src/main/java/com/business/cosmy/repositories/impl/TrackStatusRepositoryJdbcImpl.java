package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Pageable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.TrackStatusDTO;
import com.business.cosmy.dto.TrackStatusResponse;
import com.business.cosmy.repositories.jdbc.TrackStatusRepositoryJdbc;
import com.business.cosmy.dto.OrderNoPrintQuotationReportDTO;
import com.business.cosmy.dto.StepIdGroupDTO;
import com.business.cosmy.dto.StepListDTO;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class TrackStatusRepositoryJdbcImpl implements TrackStatusRepositoryJdbc {

	@Autowired
	private final JdbcTemplate jdbcTemplate;

	@Autowired
	public TrackStatusRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
		this.jdbcTemplate = jdbcTemplate;
	}

	@Override
	public TrackStatusResponse findByCustomerId(Pageable pageable, String search, String startDate, String endDate,
			Integer filterId_group) {

		String queryStr = "SELECT H.ORDER_NO, H.ORDER_ID, " +
				"H.ORDER_DATE, " +
				"H.TOTAL_ORDER_AMT_INCVAT AS amount, " +
				"H.STEP_ID, " +
				"CASE " +
				"    WHEN H.STEP_ID IN (22, 24, 30, 32, 35, 50) THEN H.STEP_ID " +
				"    ELSE SG.STEP_ID_GROUP " +
				"  END AS stepId_group " +
				"FROM CMY_DEMAND_ORDER_H H " +
				"LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID " +
				"LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP " +
				"WHERE (CONVERT(DATE, H.ORDER_DATE, 107) >= ? AND CONVERT(DATE, H.ORDER_DATE, 107) <= ? ) ";
		List<Object> params = new ArrayList<>();

		params.add(startDate);
		params.add(endDate);

		if (search != null && !search.trim().isEmpty()) {

			// queryStr += "AND (H.ORDER_NO LIKE ? ) ";
			queryStr += "AND (H.ORDER_NO LIKE ? ) ";

			String searchPattern = "%" + search + "%";
			params.add(searchPattern);

		}

		if (filterId_group != null) {
			if (!queryStr.contains("WHERE ")) {
				queryStr += "WHERE ";
			} else {
				queryStr += "AND ";
			}
			queryStr += "(CASE WHEN H.STEP_ID IN (22, 24, 30, 32, 35, 50) THEN H.STEP_ID ELSE SG.STEP_ID_GROUP END = ?)";
			params.add(filterId_group);

		}

		String sortClause = pageable.getSort().isSorted() ? pageable.getSort().stream()
				.map(order -> {
					switch (order.getProperty()) {

						case "orderDate":
							return "H.ORDER_DATE " + order.getDirection().name();
						case "stepId_group":
							return "CASE WHEN H.STEP_ID IN (22, 24, 30, 32, 35, 50) THEN H.STEP_ID ELSE SG.STEP_ID_GROUP END "
									+ order.getDirection().name();

						default:
							throw new IllegalArgumentException("Invalid sort field: " + order.getProperty());
					}
				}).collect(Collectors.joining(", "))
				: "H.ORDER_DATE DESC, SG.STEP_ID_GROUP ASC ";

		queryStr += "GROUP BY H.ORDER_NO, H.ORDER_ID, H.ORDER_DATE, H.TOTAL_ORDER_AMT_INCVAT, H.STEP_ID, CASE WHEN H.STEP_ID IN (22, 24, 30, 32, 35, 50) THEN H.STEP_ID ELSE SG.STEP_ID_GROUP END ";

		queryStr += " ORDER BY " + sortClause + " OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

		params.add(pageable.getPageNumber() * pageable.getPageSize());
		params.add(pageable.getPageSize());

		List<TrackStatusDTO> trackStatusList = jdbcTemplate.query(queryStr, rs -> {
			List<TrackStatusDTO> list = new ArrayList<>();
			while (rs.next()) {
				TrackStatusDTO dto = new TrackStatusDTO();
				dto.setOrderId(rs.getInt("ORDER_ID"));
				dto.setOrderNo(rs.getString("ORDER_NO"));
				dto.setOrderDate(rs.getTimestamp("ORDER_DATE").toLocalDateTime());
				dto.setAmount(rs.getBigDecimal("AMOUNT"));
				dto.setStepId(rs.getInt("STEP_ID"));
				dto.setStepId_group(rs.getInt("stepId_group"));
				// Query ย่อยหา Step ล่าสุด
				try {
					List<StepListDTO> stepList = jdbcTemplate.query(
							"SELECT * FROM (" +
									"    SELECT ORDER_ID, USER_ID, NAME, SURNAME, STEP_ID, TIME_STAMP, " +
									"           ROW_NUMBER() OVER (PARTITION BY STEP_ID ORDER BY TIME_STAMP DESC) as rn "
									+
									"    FROM LOG_STEP_DATA " +
									"    WHERE ORDER_ID = ?" +
									") sub WHERE rn = 1",
							(rs2, rowNum) -> {
								StepListDTO stepDto = new StepListDTO();
								stepDto.setOrderId(rs2.getInt("ORDER_ID"));
								stepDto.setUser_id(rs2.getString("USER_ID"));
								stepDto.setName(rs2.getString("NAME"));
								stepDto.setSurname(rs2.getString("SURNAME"));
								stepDto.setStep_id(rs2.getInt("STEP_ID"));
								stepDto.setTime_stamp(rs2.getTimestamp("TIME_STAMP").toLocalDateTime());
								return stepDto;
							},
							dto.getOrderId());

					dto.setStepList(stepList);
				} catch (EmptyResultDataAccessException e) {
					dto.setStepList(null);
				}

				list.add(dto);
			}
			return list;
		}, params.toArray());

		String sql = "SELECT COUNT(ORDER_ID) AS ORDER_COUNT FROM ( "
				+ "SELECT DISTINCT H.ORDER_ID "
				+ "FROM CMY_DEMAND_ORDER_H H "
				+ "LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID "
				+ "LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP ";

		List<Object> params2 = new ArrayList<>();

		if (!sql.contains("WHERE ")) {
			sql += "WHERE ";
		} else {
			sql += "AND ";
		}
		sql += " (CONVERT(DATE, H.ORDER_DATE, 107) >= ? AND CONVERT(DATE, H.ORDER_DATE, 107) <= ? ) ";
		params2.add(startDate);
		params2.add(endDate);

		if (search != null && !search.trim().isEmpty()) {
			if (!sql.contains("WHERE ")) {
				sql += "WHERE ";
			} else {
				sql += "AND ";
			}
			// sql += "(H.ORDER_NO LIKE ? ) ";
			sql += "(H.ORDER_NO LIKE ? ) ";

			String searchPattern = "%" + search + "%";
			params2.add(searchPattern);

		}

		if (filterId_group != null) {
			if (!sql.contains("WHERE ")) {
				sql += "WHERE ";
			} else {
				sql += "AND ";
			}
			sql += "(CASE WHEN H.STEP_ID IN (22, 24, 30, 32, 35, 50) THEN H.STEP_ID ELSE SG.STEP_ID_GROUP END = ?)";
			params2.add(filterId_group);

		}

		sql += "GROUP BY H.ORDER_ID "
				+ ") AS A ";

		int total = jdbcTemplate.queryForObject(sql, Integer.class, params2.toArray());
		TrackStatusResponse response = new TrackStatusResponse();
		response.setTrackStatusList(trackStatusList);
		response.setTotal(total);
		return response;
	}

	public List<StepIdGroupDTO> getStepIdGroup() {
		String sql = "SELECT STEP_ID_GROUP, STEP_ID_GROUP_NAME, SHOW_STEP_ID_GROUP FROM CM_MAS_STEP_GROUP";

		return jdbcTemplate.query(sql, new BeanPropertyRowMapper<>(StepIdGroupDTO.class));
	}

	@Override
	public List<OrderNoPrintQuotationReportDTO> PrintQuotationPageReportByOrderNo(String orderno) {

		String sSql = "WITH numberedrows AS (" +
				"    SELECT" +
				"        dd.ORDER_NO AS orderno," +
				"        ISNULL(d.SALES_NUMBER, '-') AS salesorderno, " +
				"        ISNULL(LEFT(d.MATERIAL, 6), '-') AS style, " +
				"        d.MATERIAL, " +
				"        ISNULL(LEFT(d.MATERIAL, 10), '-') AS items," +
				"        ISNULL(pc.BUS_NAME, '') AS bus_name, " +
				"        ISNULL(mb.BUS_DESC, '') AS bus_desc, " +
				"        dd.REQ_QTY AS req_qty, " +
				"        d.NET_VALUE AS net_value, " +
				"        d.TAX_AMOUNT AS tax_amount, " +
				"        d.CUM_CF_QTY AS cf_qty, " +
				"        h.DISCOUNT_RATE AS discount_rate, " +
				"        h.BILLING_NO AS billing_no, " +
				"        FORMAT(CONVERT(DATE, h.billing_date, 103), 'dd.MM.yyyy') AS billing_date, " +
				"        dd.PRICE_INCVAT AS price, " +
				"        dd.PRICE_EXCVAT AS price_excvat, " +
				"        ROW_NUMBER() OVER ( " +
				"            PARTITION BY dd.ORDER_NO, h.BILLING_NO, d.REF_ID, LEFT(d.MATERIAL, 6), dd.PRICE_INCVAT " +
				"            ORDER BY dd.ORDER_NO " +
				"        ) AS row_no, " +
				"        pt.ISCal_DSICOUNT_RATE " +
				"    FROM cosmy_online.dbo.cm_sap_sales_order_d d " +
				"    INNER JOIN cosmy_online.dbo.cmy_demand_order_d dd ON d.ORDER_NO = dd.ORDER_NO  " +
				"    INNER JOIN cosmy_online.dbo.cm_sap_sales_order_h h ON d.ORDER_NO = h.ORDER_NO AND d.SALES_NUMBER = h.SALES_ORDER_NO"
				+
				"    INNER JOIN cosmy_online.dbo.cmy_demand_order_h dh ON dd.ORDER_NO = dh.ORDER_NO  " +
				"    LEFT JOIN cosmy_online.dbo.cm_total_discounted td ON d.REF_ID = td.REF_ID " +
				"    LEFT JOIN cosmy_online.dbo.cm_mas_prodgrp_code pc ON LEFT(d.MATERIAL, 3) = pc.PRODGRP_CODE " +
				"    INNER JOIN cosmy_online.dbo.cm_mas_product_type pt ON pc.PRODUCT_TYPE_ID = pt.PRODUCT_TYPE_ID " +
				"    LEFT JOIN cosmy_online.dbo.cm_mas_business mb ON pc.BUS_NAME = mb.BUS_NAME " +
				"    WHERE LEFT(d.MATERIAL, 10) = dd.STYLE + dd.CUP_SAP + dd.SIZE_SAP + dd.COLOR  " +
				"        AND dh.STEP_ID >= 50  " +
				"        AND dh.STEP_ID != 99 " +
				"        AND d.ORDER_NO = ? " +
				"    GROUP BY  " +
				"        dd.ORDER_NO, " +
				"        d.SALES_NUMBER, " +
				"        LEFT(d.MATERIAL, 6), " +
				"        LEFT(d.MATERIAL, 10), " +
				"        dd.REQ_QTY, " +
				"        pc.BUS_NAME, " +
				"        mb.BUS_DESC, " +
				"        d.CUM_CF_QTY, " +
				"        d.NET_VALUE, " +
				"        d.TAX_AMOUNT, " +
				"        dd.ORDER_AMT_EXCVAT, " +
				"        dd.PRICE_INCVAT, " +
				"        d.REF_ID, " +
				"        h.BILLING_DATE, " +
				"        h.TOT_QTY, " +
				"        h.BILLING_NO, " +
				"        h.DISCOUNT_RATE, " +
				"        dd.PRICE_EXCVAT, " +
				"        pt.ISCal_DSICOUNT_RATE, " +
				"        d.MATERIAL " +
				"), " +
				"sub_style AS ( " +
				"    SELECT " +
				"        orderno, " +
				"        salesorderno, " +
				"        billing_date, " +
				"        billing_no, " +
				"        style, " +
				"        MATERIAL, " +
				"        bus_name, " +
				"        bus_desc, " +
				"        discount_rate, " +
				"        price, " +
				"        price * SUM(cf_qty) AS price_incvat, " +
				"        net_value + tax_amount AS amount_incvat, " +
				"        SUM(cf_qty) AS total_cf_qty, " +
				"        SUM(CASE " +
				"            WHEN ISCal_DSICOUNT_RATE = 'Y' THEN cf_qty " +
				"            ELSE 0 " +
				"        END) AS total_qty_discount " +
				"    FROM numberedrows " +
				"    GROUP BY " +
				"        orderno," +
				"        salesorderno," +
				"        billing_date," +
				"        billing_no," +
				"        style," +
				"        bus_name," +
				"        bus_desc," +
				"        discount_rate," +
				"        price," +
				"        net_value," +
				"        tax_amount," +
				"        MATERIAL" +
				") " +
				"SELECT " +
				"    orderno, " +
				"    billing_date, " +
				"    billing_no, " +
				"    style, " +
				"    discount_rate, " +
				"    SUM(price_incvat) AS price_incvat, " +
				"    SUM(amount_incvat) AS amount_incvat, " +
				"    SUM(total_cf_qty) AS total_cf_qty, " +
				"    SUM(total_qty_discount) AS total_qty_discount" +
				"    FROM " +
				"	sub_style " +
				"GROUP BY " +
				"    orderno, " +
				"    billing_date, " +
				"    billing_no, " +
				"    style, " +
				"    discount_rate;";

		List<Object> params = new ArrayList<>();
		params.add(orderno);
		List<OrderNoPrintQuotationReportDTO> response = new ArrayList<>();

		try {
			response = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(OrderNoPrintQuotationReportDTO.class),
					params.toArray());
			System.out.println(" executing query: " + response);
		} catch (DataAccessException e) {
			System.out.println("Error executing query: " + e.getMessage());
		}

		return response;
	}

	@Override
	public List<OrderNoPrintQuotationReportDTO> PrintQuotationReportByOrderNo(String orderno) {

				String sSql = "SELECT " +
				"    orderno, " +
				"    salesorderno, " +
				"    ref_id, " +
				"    bus_name, " +
				"    bus_desc, " +
				"    style, " +
				"    items, " +
				"    req_qty, " +
				"    SUM(cf_qty) AS cf_qty, " +
				"    billing_no, " +
				"    billing_date, " +
				"    discount_rate, " +
				"    price, " +
				"    price_excvat, " +
				"    SUM(ex_amount) AS ex_amount, " +
				"    SUM(ex_discount) AS ex_discount, " +
				"    SUM(ex_net) AS ex_net, " +
				"    SUM(vat) AS vat, " +
				"    SUM(total_amount) AS total_amount " +
				"FROM ( " +
				"    SELECT DISTINCT " +
				"        dd.ORDER_NO AS orderno, " +
				"        ISNULL(d.SALES_NUMBER, '-') AS salesorderno, " +
				"        ISNULL(d.REF_ID, '-') AS ref_id, " +
				"        ISNULL(pc.BUS_NAME, '-') AS bus_name, " +
				"        ISNULL(mb.BUS_DESC, '-') AS bus_desc, " +
				"        ISNULL(LEFT(d.MATERIAL, 6), dd.STYLE) AS style, " +
				"        ISNULL(LEFT(d.MATERIAL, 10), dd.STYLE + dd.CUP_SAP + dd.SIZE_SAP + dd.COLOR) AS items, " +
				"        dd.REQ_QTY AS req_qty, " +
				"        ISNULL(d.CUM_CF_QTY, 0) AS cf_qty, " +
				"        ISNULL(h.DISCOUNT_RATE, 0) AS discount_rate, " +
				"        ISNULL(h.BILLING_NO, '-') AS billing_no, " +
				"        ROW_NUMBER() OVER ( " +
				"            PARTITION BY dd.ORDER_NO, d.SALES_NUMBER, d.REF_ID, LEFT(d.MATERIAL, 10), dd.PRICE_INCVAT "
				+
				"            ORDER BY dd.ORDER_NO " +
				"        ) AS row_no, " +
				"        CASE " +
				"            WHEN h.billing_date IS NULL THEN '-' " +
				"            ELSE FORMAT(CONVERT(DATE, h.billing_date, 103), 'dd.MM.yyyy') " +
				"        END AS billing_date, " +
				"        dd.PRICE_INCVAT AS price, " +
				"        dd.PRICE_EXCVAT AS price_excvat, " +
				"        CASE " +
				"            WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0 " +
				"            ELSE dd.PRICE_EXCVAT * d.CUM_CF_QTY " +
				"        END AS ex_amount, " +
				"        CAST( " +
				"            CASE " +
				"                WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0 " +
				"                ELSE ROUND((dd.PRICE_EXCVAT * d.CUM_CF_QTY) * (ISNULL(h.DISCOUNT_RATE, 0) / 100.0), 2) "
				+
				"            END AS DECIMAL(18, 2)) AS ex_discount, " +
				"        CAST( " +
				"            CASE " +
				"                WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0 " +
				"                ELSE ROUND( " +
				"                    (((dd.PRICE_EXCVAT * d.CUM_CF_QTY) - " +
				"                      (dd.PRICE_EXCVAT * d.CUM_CF_QTY * ISNULL(h.DISCOUNT_RATE, 0) / 100.0)) * 1.07) - "
				+
				"                    (((dd.PRICE_EXCVAT * d.CUM_CF_QTY) - " +
				"                      (dd.PRICE_EXCVAT * d.CUM_CF_QTY * ISNULL(h.DISCOUNT_RATE, 0) / 100.0)) * 0.07), "
				+
				"                2) " +
				"            END AS DECIMAL(18, 2)) AS ex_net, " +
				"        CAST( " +
				"            CASE " +
				"                WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0 " +
				"                ELSE (((dd.PRICE_EXCVAT * d.CUM_CF_QTY) - " +
				"                      (dd.PRICE_EXCVAT * d.CUM_CF_QTY * ISNULL(h.DISCOUNT_RATE, 0) / 100.0)) * 0.07) "
				+
				"            END AS DECIMAL(18, 2)) AS vat, " +
				"        CAST( " +
				"            CASE " +
				"                WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0 " +
				"                ELSE ((dd.PRICE_EXCVAT * d.CUM_CF_QTY) - " +
				"                      (dd.PRICE_EXCVAT * d.CUM_CF_QTY * ISNULL(h.DISCOUNT_RATE, 0) / 100.0)) * 1.07 " +
				"            END AS DECIMAL(18, 2)) AS total_amount " +
				"    FROM cosmy_online.dbo.cmy_demand_order_d dd " +
				"    INNER JOIN cosmy_online.dbo.cmy_demand_order_h dh ON dd.ORDER_NO = dh.ORDER_NO " +
				"    LEFT JOIN cosmy_online.dbo.cm_sap_sales_order_d d ON d.order_no = dd.order_no " +
				"        AND LEFT(d.MATERIAL, 10) = dd.STYLE + dd.CUP_SAP + dd.SIZE_SAP + dd.COLOR " +
				"    LEFT JOIN cosmy_online.dbo.cm_sap_sales_order_h h ON d.ORDER_NO = h.ORDER_NO " +
				"        AND d.SALES_NUMBER = h.SALES_ORDER_NO " +
				"    LEFT JOIN cosmy_online.dbo.cm_mas_prodgrp_code pc ON LEFT(d.MATERIAL, 3) = pc.PRODGRP_CODE " +
				"    LEFT JOIN cosmy_online.dbo.cm_mas_business mb ON pc.BUS_NAME = mb.BUS_NAME " +
				"    WHERE dh.STEP_ID >= 50 AND dh.STEP_ID != 99 " +
				"        AND ISNULL(d.CUM_CF_QTY, 0) != 0 " +
				"        AND dd.ORDER_NO = ? " +
				") AS SubQueryAlias " +
				"GROUP BY " +
				"    orderno, salesorderno, ref_id, bus_name, bus_desc, " +
				"    req_qty, discount_rate, style, items, " +
				"    billing_no, billing_date, price, price_excvat " +
				"ORDER BY " +
				"    salesorderno ASC, style ASC, items ASC;";

		List<Object> params = new ArrayList<>();
		params.add(orderno);
		List<OrderNoPrintQuotationReportDTO> response = new ArrayList<>();

		try {
			response = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(OrderNoPrintQuotationReportDTO.class),
					params.toArray());
			System.out.println(" executing query: " + response);
		} catch (DataAccessException e) {
			System.out.println("Error executing query: " + e.getMessage());
		}

		return response;
	}

	@Override
	public List<OrderNoPrintQuotationReportDTO> PrintQuotationNoItemsReportByOrderNo(String orderno) {

		String sSql = "SELECT " +
				"    orderno, " +
				"    salesorderno, " +
				"    ref_id, " +
				"    bus_name, " +
				"    bus_desc, " +
				"    style, " +
				"    items, " +
				"    req_qty, " +
				"    SUM(cf_qty) AS cf_qty, " +
				"    billing_no, " +
				"    billing_date, " +
				"    discount_rate, " +
				"    price, " +
				"    price_excvat, " +
				"    SUM(ex_amount) AS ex_amount, " +
				"    SUM(ex_discount) AS ex_discount, " +
				"    SUM(ex_net) AS ex_net, " +
				"    SUM(vat) AS vat, " +
				"    SUM(total_amount) AS total_amount " +
				"FROM ( " +
				"    SELECT DISTINCT " +
				"        dd.ORDER_NO AS orderno, " +
				"        ISNULL(d.SALES_NUMBER, '-') AS salesorderno, " +
				"        ISNULL(d.REF_ID, '-') AS ref_id, " +
				"        ISNULL(pc.BUS_NAME, '-') AS bus_name, " +
				"        ISNULL(mb.BUS_DESC, '-') AS bus_desc, " +
				"        ISNULL(LEFT(d.MATERIAL, 6), dd.STYLE) AS style, " +
				"        ISNULL(LEFT(d.MATERIAL, 10), dd.STYLE + dd.CUP_SAP + dd.SIZE_SAP + dd.COLOR) AS items, " +
				"        dd.REQ_QTY AS req_qty, " +
				"        ISNULL(d.CUM_CF_QTY, 0) AS cf_qty, " +
				"        ISNULL(h.DISCOUNT_RATE, 0) AS discount_rate, " +
				"        ISNULL(h.BILLING_NO, '-') AS billing_no, " +
				"        ROW_NUMBER() OVER ( " +
				"            PARTITION BY dd.ORDER_NO, d.SALES_NUMBER, d.REF_ID, LEFT(d.MATERIAL, 10), dd.PRICE_INCVAT "
				+
				"            ORDER BY dd.ORDER_NO " +
				"        ) AS row_no, " +
				"        CASE " +
				"            WHEN h.billing_date IS NULL THEN '-' " +
				"            ELSE FORMAT(CONVERT(DATE, h.billing_date, 103), 'dd.MM.yyyy') " +
				"        END AS billing_date, " +
				"        dd.PRICE_INCVAT AS price, " +
				"        dd.PRICE_EXCVAT AS price_excvat, " +
				"        CASE " +
				"            WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0 " +
				"            ELSE dd.PRICE_EXCVAT * d.CUM_CF_QTY " +
				"        END AS ex_amount, " +
				"        CAST( " +
				"            CASE " +
				"                WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0 " +
				"                ELSE ROUND((dd.PRICE_EXCVAT * d.CUM_CF_QTY) * (ISNULL(h.DISCOUNT_RATE, 0) / 100.0), 2) "
				+
				"            END AS DECIMAL(18, 2)) AS ex_discount, " +
				"        CAST( " +
				"            CASE " +
				"                WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0 " +
				"                ELSE ROUND( " +
				"                    (((dd.PRICE_EXCVAT * d.CUM_CF_QTY) - " +
				"                      (dd.PRICE_EXCVAT * d.CUM_CF_QTY * ISNULL(h.DISCOUNT_RATE, 0) / 100.0)) * 1.07) - "
				+
				"                    (((dd.PRICE_EXCVAT * d.CUM_CF_QTY) - " +
				"                      (dd.PRICE_EXCVAT * d.CUM_CF_QTY * ISNULL(h.DISCOUNT_RATE, 0) / 100.0)) * 0.07), "
				+
				"                2) " +
				"            END AS DECIMAL(18, 2)) AS ex_net, " +
				"        CAST( " +
				"            CASE " +
				"                WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0 " +
				"                ELSE (((dd.PRICE_EXCVAT * d.CUM_CF_QTY) - " +
				"                      (dd.PRICE_EXCVAT * d.CUM_CF_QTY * ISNULL(h.DISCOUNT_RATE, 0) / 100.0)) * 0.07) "
				+
				"            END AS DECIMAL(18, 2)) AS vat, " +
				"        CAST( " +
				"            CASE " +
				"                WHEN ISNULL(d.CUM_CF_QTY, 0) = 0 THEN 0 " +
				"                ELSE ((dd.PRICE_EXCVAT * d.CUM_CF_QTY) - " +
				"                      (dd.PRICE_EXCVAT * d.CUM_CF_QTY * ISNULL(h.DISCOUNT_RATE, 0) / 100.0)) * 1.07 " +
				"            END AS DECIMAL(18, 2)) AS total_amount " +
				"    FROM cosmy_online.dbo.cmy_demand_order_d dd " +
				"    INNER JOIN cosmy_online.dbo.cmy_demand_order_h dh ON dd.ORDER_NO = dh.ORDER_NO " +
				"    LEFT JOIN cosmy_online.dbo.cm_sap_sales_order_d d ON d.order_no = dd.order_no " +
				"        AND LEFT(d.MATERIAL, 10) = dd.STYLE + dd.CUP_SAP + dd.SIZE_SAP + dd.COLOR " +
				"    LEFT JOIN cosmy_online.dbo.cm_sap_sales_order_h h ON d.ORDER_NO = h.ORDER_NO " +
				"        AND d.SALES_NUMBER = h.SALES_ORDER_NO " +
				"    LEFT JOIN cosmy_online.dbo.cm_mas_prodgrp_code pc ON LEFT(d.MATERIAL, 3) = pc.PRODGRP_CODE " +
				"    LEFT JOIN cosmy_online.dbo.cm_mas_business mb ON pc.BUS_NAME = mb.BUS_NAME " +
				"    WHERE dh.STEP_ID >= 50 AND dh.STEP_ID != 99 " +
				"        AND ISNULL(d.CUM_CF_QTY, 0) = 0 " +
				"        AND dd.ORDER_NO = ? " +
				") AS SubQueryAlias " +
				"GROUP BY " +
				"    orderno, salesorderno, ref_id, bus_name, bus_desc, " +
				"    req_qty, discount_rate, style, items, " +
				"    billing_no, billing_date, price, price_excvat " +
				"ORDER BY " +
				"    salesorderno ASC, style ASC, items ASC;";

		List<Object> params = new ArrayList<>();
		params.add(orderno);
		List<OrderNoPrintQuotationReportDTO> response = new ArrayList<>();

		try {
			response = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(OrderNoPrintQuotationReportDTO.class),
					params.toArray());
			System.out.println(" executing query: " + response);
		} catch (DataAccessException e) {
			System.out.println("Error executing query: " + e.getMessage());
		}

		return response;
	}

}