package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.CartItem;
import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.DiscountRateOrder;
import com.business.cosmy.dto.OrderDTO;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.OrderRateDTO;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.dto.StatusOrderDetailDTO;
import com.business.cosmy.dto.StockItem;
import com.business.cosmy.dto.TotalOrderWaitCreateSales;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.OrderSAPInfo;
import com.business.cosmy.entity.OrderDetail;
import com.business.cosmy.dto.salesOrder.SalesOrderRequest.SalesOrderRequestDTO;
import com.business.cosmy.dto.salesOrder.SaleOrderPrintPacking.SaleOrderPrintPackingDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.DetailSAPData;
import com.business.cosmy.dto.salesOrder.SalesOrderRequest.SalesOrderItemDTO;
import com.business.cosmy.repositories.jdbc.OrderRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class OrderRepositoryJdbcImpl implements OrderRepositoryJdbc {

	@Autowired
	private final JdbcTemplate jdbcTemplate;

	@Autowired
	public OrderRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
		this.jdbcTemplate = jdbcTemplate;
	}

	@Override
	public Page<OrderDTO> findAll(Integer stepId, Pageable pageable) {
		List<Object> params = new ArrayList<>();
		List<OrderDTO> orderList = new ArrayList<>();
		String baseSql;
		String countSql;

		if (stepId == 30 || stepId == 32 || stepId == 35) {
			// SQL for stepId 30, 32, 35
			baseSql = "SELECT H.ORDER_NO, H.ORDER_DATE, " +
					"SUM(SALE_H.TOT_AMOUNT) AS TOTAL_PRICE, " +
					"SUM(SALE_H.TOT_QTY) AS REQ_QTY," +
					"H.STEP_ID " +
					"FROM CMY_DEMAND_ORDER_H H " +
					"LEFT JOIN CM_SAP_SALES_ORDER_H SALE_H ON SALE_H.ORDER_NO = H.ORDER_NO " +
					"WHERE H.STEP_ID = ? AND H.STATUS_ID = 'A' " +
					"GROUP BY H.ORDER_NO, H.ORDER_DATE, H.STEP_ID " +
					"ORDER BY H.ORDER_DATE ASC OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

			countSql = "SELECT COUNT(DISTINCT H.ORDER_NO) " +
					"FROM CMY_DEMAND_ORDER_H H " +
					"LEFT JOIN CM_SAP_SALES_ORDER_H SALE_H ON SALE_H.ORDER_NO = H.ORDER_NO " +
					"WHERE H.STEP_ID = ? AND H.STATUS_ID = 'A'";

			params.add(stepId);
			params.add(pageable.getOffset());
			params.add(pageable.getPageSize());
		} else {
			// SQL for other stepId values
			baseSql = "WITH StockData AS ( " +
					"SELECT LEFT(item_code, 10) AS ITEM_CODE, " +
					"LEFT(item_code, 6) AS ITEM_STYLE, " +
					"SUBSTRING(item_code, 7, 1) AS ITEM_CUP, " +
					"SUBSTRING(item_code, 8, 1) AS ITEM_SIZE, " +
					"SUBSTRING(item_code, 9, 2) AS ITEM_COLOR, " +
					"SUM(site_BGK5) AS STOCK_QTY_BGK5, " +
					"SUM(site_040) AS STOCK_QTY_G " +
					"FROM dbo.CM_ITEM_SKU_ORIGINAL " +
					"GROUP BY LEFT(item_code, 10), LEFT(item_code, 6), SUBSTRING(item_code, 7, 1), " +
					"SUBSTRING(item_code, 8, 1), SUBSTRING(item_code, 9, 2) " +
					"), " +
					"DemandData AS ( " +
					"SELECT H.ORDER_NO, H.ORDER_DATE, D.REQ_QTY, H.STEP_ID, D.[STYLE], D.CUP, D.[SIZE], D.COLOR, " +
					"COALESCE(D.ORDER_AMT_INCVAT, 0) AS PRICE, C.CUP_SAP, C.SIZE_SAP " +
					"FROM CMY_DEMAND_ORDER_H H " +
					"LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO " +
					"LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] AND C.PRODUCT_ID = D.PRODUCT_ID "
					+
					"WHERE H.STEP_ID = ? AND H.STATUS_ID = 'A' " +
					"GROUP BY H.ORDER_NO, H.ORDER_DATE, D.REQ_QTY, H.STEP_ID, D.[STYLE], D.CUP, D.[SIZE], D.COLOR, " +
					"C.CUP_SAP, C.SIZE_SAP, D.ORDER_AMT_INCVAT " +
					"), " +
					"OrderData AS ( " +
					"SELECT DISTINCT D.ORDER_NO, D.ORDER_DATE, D.CUP, D.[STYLE], D.SIZE, D.COLOR, S.ITEM_STYLE, D.PRICE, "
					+
					"S.ITEM_CUP, S.ITEM_SIZE, S.ITEM_COLOR, D.REQ_QTY, S.STOCK_QTY_BGK5, S.STOCK_QTY_G, D.STEP_ID, " +
					"CASE WHEN D.REQ_QTY > S.STOCK_QTY_BGK5 THEN D.REQ_QTY - S.STOCK_QTY_BGK5 ELSE 0 END AS overReqQty "
					+
					"FROM DemandData D " +
					"LEFT JOIN StockData S ON S.ITEM_STYLE = D.[STYLE] AND S.ITEM_CUP = D.CUP " +
					"AND S.ITEM_SIZE = D.SIZE_SAP AND S.ITEM_COLOR = D.COLOR " +
					") " +
					"SELECT O.ORDER_NO, O.ORDER_DATE, SUM(O.REQ_QTY) AS REQ_QTY, SUM(O.overReqQty) AS overReqQty, " +
					"O.STEP_ID, SUM(O.PRICE) AS TOTAL_PRICE " +
					"FROM OrderData O " +
					"GROUP BY O.ORDER_NO, O.ORDER_DATE, O.STEP_ID " +
					"ORDER BY O.ORDER_DATE ASC OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

			countSql = "SELECT COUNT(DISTINCT H.ORDER_NO) " +
					"FROM CMY_DEMAND_ORDER_H H " +
					"LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO " +
					"LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] AND C.PRODUCT_ID = D.PRODUCT_ID "
					+
					"WHERE H.STEP_ID = ? AND H.STATUS_ID = 'A'";

			params.add(stepId);
			params.add(pageable.getOffset());
			params.add(pageable.getPageSize());
		}

		try {
			orderList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(OrderDTO.class), params.toArray());
		} catch (DataAccessException e) {
			System.out.println(e);
		}

		int total = jdbcTemplate.queryForObject(countSql, Integer.class, stepId);

		return new PageImpl<>(orderList, pageable, total);
	}

	@Override
	public OrderProfile findOrderProfileByOrderNo(String orderNo) {
		String baseSql = "SELECT H.ORDER_NO ,M.CUSTOMER_ID ,M.CUST_NAME , M.CUST_SURNAME , SA.SHIP_ADDRESS , SA.SHIP_DISTRICT , "
				+ "SA.SHIP_PROVINCE , SA.SHIP_POSTCODE , SA.SHIP_PHONE , H.ORDER_DATE, H.STEP_ID AS stepId , "
				+ "CASE "
				+ "    WHEN H.STEP_ID IN (22, 24, 32, 35, 38) THEN H.STEP_ID "
				+ "    ELSE SG.STEP_ID_GROUP "
				+ "  END AS stepId_group "
				+ "FROM CMY_DEMAND_ORDER_H H "
				+ "LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID "
				+ "LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP "
				+ "LEFT JOIN CM_MAS_CUSTOMERS M ON M.CUSTOMER_ID = H.CUSTOMER_ID "
				+ "LEFT JOIN CM_ORDER_SHIPPING_ADDRESS SA ON SA.ORDER_NO = H.ORDER_NO "
				+ "WHERE H.ORDER_NO = ? ";

		OrderProfile response = new OrderProfile();

		try {
			response = jdbcTemplate.queryForObject(baseSql, new BeanPropertyRowMapper<>(OrderProfile.class),
					new Object[] { orderNo });

			System.out.println("SQL Result: " + response);
		} catch (DataAccessException e) {
			System.out.println(e);
		}

		return response;
	}

	@Override
	public List<Product> findProductByOrderNoAndBusName(String orderNo, List<String> busName) {

		String inSql = String.join(",", Collections.nCopies(busName.size(), "?"));

		String baseSql = "WITH PRODUCT AS (  "
				+ "SELECT PD.PRODUCT_ID , PD.PRODUCT_NAME , PD.PRODUCT_TYPE_ID , PT.PRODUCT_TYPE_NAME , PC.BUS_NAME  FROM CM_MAS_PRODUCTS PD "
				+ "LEFT JOIN CM_MAS_PRODUCT_TYPE PT ON PT.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID "
				+ "LEFT JOIN CM_MAS_PRODGRP_CODE PC ON PC.PRODGRP_CODE = LEFT(PD.PRODUCT_NAME, 3) AND PC.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID "
				+ ")SELECT P.PRODUCT_ID, P.PRODUCT_NAME, P.PRODUCT_TYPE_ID, P.PRODUCT_TYPE_NAME "
				+ " FROM CMY_DEMAND_ORDER_D D "
				+ "LEFT JOIN PRODUCT P ON P.PRODUCT_ID = D.PRODUCT_ID  "
				+ "WHERE D.ORDER_NO = ? AND P.BUS_NAME IN (" + inSql + ") "
				+ "GROUP BY P.PRODUCT_ID, P.PRODUCT_NAME, P.PRODUCT_TYPE_ID, P.PRODUCT_TYPE_NAME ";

		List<Product> productList = new ArrayList<>();
		try {
			List<Object> params = new ArrayList<>();
			params.add(orderNo);
			params.addAll(busName);

			productList = jdbcTemplate.query(baseSql, ps -> {
				for (int i = 0; i < params.size(); i++) {
					ps.setObject(i + 1, params.get(i));
				}
			}, new BeanPropertyRowMapper<>(Product.class));

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productList;
	}

	@Override
	public List<Product> findProductByOrderNo(String orderNo) {

		String baseSql = "SELECT DISTINCT PD.PRODUCT_ID, PD.PRODUCT_NAME AS PRODUCT_NAME, "
				+ "PY.PRODUCT_TYPE_ID, PY.PRODUCT_TYPE_NAME "
				// + " , D.CHECK_STOCK_BY, D.CHECK_STOCK_ON "
				+ "FROM CMY_DEMAND_ORDER_D D "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID = D.PRODUCT_ID "
				+ "LEFT JOIN CM_MAS_PRODUCT_TYPE PY ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID "
				+ "WHERE D.ORDER_NO = ? ";

		List<Product> productList = new ArrayList<>();
		try {
			productList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Product.class),
					orderNo);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productList;
	}

	@Override
	public List<ProductDetail> findProductDetailByOrderNoAndProductId(String orderNo, Integer productId) {
		String baseSql = "SELECT DISTINCT D.COLOR, D.CHECK_STOCK_BY, D.CHECK_STOCK_ON, COALESCE(IM.FILE_PATH, NULL) AS FILE_PATH "
				+ "FROM CMY_DEMAND_ORDER_D D "
				+ "LEFT JOIN CM_PRODUCT_IMAGES IM ON IM.PRODUCT_ID = D.PRODUCT_ID "
				+ "AND IM.IMAGE_HEAD = '1' "
				+ "AND IM.FLAG_DEL = '0' "
				+ "WHERE D.ORDER_NO = ? AND D.PRODUCT_ID = ? ";

		List<ProductDetail> productDetailList = new ArrayList<>();
		try {
			productDetailList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(ProductDetail.class), orderNo,
					productId);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productDetailList;
	}

	@Override
	public List<ProductDetail> findProductDetailNotConfirmQtyByOrderNoAndProductId(String orderNo, Integer productId) {
		String baseSql = "SELECT DISTINCT D.COLOR, D.CHECK_STOCK_BY, D.CHECK_STOCK_ON, COALESCE(IM.FILE_PATH, NULL) AS FILE_PATH "
				+ "FROM CMY_DEMAND_ORDER_D D "
				+ "LEFT JOIN CM_PRODUCT_IMAGES IM ON IM.PRODUCT_ID = D.PRODUCT_ID "
				+ "AND IM.IMAGE_HEAD = '1' "
				+ "AND IM.FLAG_DEL = '0' "
				+ "WHERE D.ORDER_NO = ? AND D.PRODUCT_ID = ? "
				+ "AND ( D.CHECK_STOCK_BY IS NULL AND D.CHECK_STOCK_ON IS NULL)";

		List<ProductDetail> productDetailList = new ArrayList<>();
		try {
			productDetailList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(ProductDetail.class), orderNo,
					productId);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productDetailList;
	}

	@Override
	public List<CartItem> findCartItemByOrderNoAndProductIdAndColor(String orderNo, Integer productId, String color) {
		String baseSql = "WITH StockData AS ( " +
				" SELECT LEFT(item_code, 10) AS ITEM_CODE, " +
				"        LEFT(item_code, 6) AS ITEM_STYLE, " +
				"        SUBSTRING(item_code, 7, 1) AS ITEM_CUP, " +
				"        SUBSTRING(item_code, 8, 1) AS ITEM_SIZE, " +
				"        SUBSTRING(item_code, 9, 2) AS ITEM_COLOR, " +
				"        COALESCE(SUM(site_BGK5), 0) AS STOCK_QTY_BGK5, " +
				"        SUM(site_040) AS STOCK_QTY_G " +
				" FROM CM_ITEM_SKU_ORIGINAL " +
				" GROUP BY LEFT(item_code, 10), LEFT(item_code, 6), SUBSTRING(item_code, 7, 1), " +
				"          SUBSTRING(item_code, 8, 1), SUBSTRING(item_code, 9, 2) ), " +

				"ReservedData AS ( " +
				" SELECT LEFT(ITEM_CODE, 6) AS ITEM_STYLE, SUBSTRING(ITEM_CODE, 7, 1) AS ITEM_CUP, " +
				"        SUBSTRING(ITEM_CODE, 8, 1) AS ITEM_SIZE, COLOR, SUM(ORDER_RESERVED) AS TOTAL_RESERVED " +
				" FROM CM_TOTAL_REQUIRED_LIST " +
				" WHERE ORDER_NO != ? " +
				" GROUP BY LEFT(ITEM_CODE, 6), SUBSTRING(ITEM_CODE, 7, 1), SUBSTRING(ITEM_CODE, 8, 1), COLOR ), " +

				"DemandData AS ( " +
				" SELECT H.ORDER_NO, H.ORDER_DATE, D.REQ_QTY, H.STEP_ID, D.[STYLE], D.CUP, D.[SIZE], D.COLOR, " +
				"        C.CUP_SAP, C.SIZE_SAP, D.PRICE_EXCVAT AS PRICE, D.PRODUCT_ID, D.D_ORDER_ID, D.SEQ_NO, " +
				"        CASE WHEN D.CHECK_STOCK_BY IS NULL THEN NULL " +
				"             ELSE CONCAT(TU.EMP_NAME, ' ', TU.EMP_SURNAME) END AS CHECK_STOCK_BY, " +
				"        D.CHECK_STOCK_ON " +
				" FROM CMY_DEMAND_ORDER_H H " +
				" LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO " +
				" LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] AND C.PRODUCT_ID = D.PRODUCT_ID "
				+
				" LEFT JOIN CM_TWC_USERS TU ON TU.EMP_ID = D.CHECK_STOCK_BY " +
				" WHERE (H.STEP_ID < 35 AND H.STATUS_ID = 'A') OR (H.STEP_ID = 99 AND H.STATUS_ID = 'D') " +
				" GROUP BY H.ORDER_NO, H.ORDER_DATE, D.REQ_QTY, H.STEP_ID, D.[STYLE], D.CUP, D.[SIZE], D.COLOR, " +
				"          C.CUP_SAP, C.SIZE_SAP, D.PRICE_EXCVAT, D.PRODUCT_ID, D.D_ORDER_ID, D.SEQ_NO, " +
				"          TU.EMP_NAME, TU.EMP_SURNAME, D.CHECK_STOCK_BY, D.CHECK_STOCK_ON ) " +

				"SELECT D.D_ORDER_ID, D.SEQ_NO, D.CUP, D.SIZE, D.CUP_SAP, D.SIZE_SAP, D.REQ_QTY, D.PRICE, " +
				"       COALESCE(S.STOCK_QTY_BGK5, 0) AS STOCK_QTY_BGK5, " +
				"       COALESCE(S.STOCK_QTY_G, 0) AS STOCK_QTY_G, " +
				"       CASE WHEN (S.STOCK_QTY_BGK5 - (COALESCE(R.TOTAL_RESERVED, 0))) > 0 THEN "
				+ "       	   CASE WHEN (S.STOCK_QTY_BGK5 - (COALESCE(R.TOTAL_RESERVED, 0))) > D.REQ_QTY THEN 0 ELSE D.REQ_QTY - (S.STOCK_QTY_BGK5 - (COALESCE(R.TOTAL_RESERVED, 0))) "
				+ "       END ELSE D.REQ_QTY END AS overReqQty, "
				+ "       CASE WHEN (S.STOCK_QTY_BGK5 - (COALESCE(R.TOTAL_RESERVED, 0))) > 0 THEN "
				+ "            CASE WHEN (S.STOCK_QTY_BGK5 - (COALESCE(R.TOTAL_RESERVED, 0))) > D.REQ_QTY THEN D.REQ_QTY ELSE (S.STOCK_QTY_BGK5 - (COALESCE(R.TOTAL_RESERVED, 0))) "
				+ "       END ELSE 0 END AS actualQty,  " +
				"       D.CHECK_STOCK_BY, D.CHECK_STOCK_ON, COALESCE(R.TOTAL_RESERVED, 0) AS ORDER_RESERVED " +
				"FROM DemandData D " +

				"LEFT JOIN StockData S ON S.ITEM_STYLE = D.[STYLE] " +
				"    AND S.ITEM_CUP = D.CUP AND S.ITEM_SIZE = D.SIZE_SAP AND S.ITEM_COLOR = D.COLOR " +
				"LEFT JOIN ReservedData R ON R.ITEM_STYLE = S.ITEM_STYLE " +
				"    AND R.ITEM_CUP = S.ITEM_CUP AND R.ITEM_SIZE = S.ITEM_SIZE AND R.COLOR = S.ITEM_COLOR " +
				"WHERE D.ORDER_NO = ? AND D.PRODUCT_ID = ? AND D.COLOR = ? " +
				"GROUP BY D.D_ORDER_ID, D.SEQ_NO, D.CUP, D.SIZE, D.CUP_SAP, D.SIZE_SAP, D.REQ_QTY, D.PRICE, " +
				"         S.STOCK_QTY_BGK5, S.STOCK_QTY_G, D.CHECK_STOCK_BY, D.CHECK_STOCK_ON, R.TOTAL_RESERVED";

		List<CartItem> itemList = new ArrayList<>();
		try {
			itemList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(CartItem.class),
					orderNo, orderNo, productId, color);
		} catch (DataAccessException e) {
			System.out.println("Error fetching cart items: " + e.getMessage());
		}
		return itemList;
	}

	@Override
	public void updateStatusCheckQtyByOrderNo(String orderNo) {
		String sql = "UPDATE COSMY_ONLINE.dbo.CMY_DEMAND_ORDER_H SET STEP_ID = 22 WHERE ORDER_NO = ?";
		jdbcTemplate.update(sql, orderNo);
	}

	@Override
	public void updateStatusCalDiscountByOrderNo(String orderNo) {
		String sql = "UPDATE COSMY_ONLINE.dbo.CMY_DEMAND_ORDER_H SET STEP_ID = 24 WHERE ORDER_NO = ?";
		jdbcTemplate.update(sql, orderNo);
	}

	@Override
	public List<DiscountRateOrder> findTempByOrderNo(String orderNo) {
		String baseSql = "SELECT DISTINCT DISCOUNT_RATE " + "FROM TEMP_CMY_DEMAND_ORDER_D_RATE  "
				+ "WHERE ORDER_NO = ? AND CHECK_STOCK = '1' ";

		List<DiscountRateOrder> rateList = new ArrayList<>();
		try {
			rateList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(DiscountRateOrder.class), orderNo);
		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return rateList;
	}

	@Override
	public List<DiscountRateOrder> findByOrderNo(String orderNo) {
		String baseSql = "SELECT DISTINCT DISCOUNT_RATE " + "FROM CMY_DEMAND_ORDER_D_RATE  "
				+ "WHERE ORDER_NO = ? AND CHECK_STOCK = '1' AND DISCOUNT_RATE IS NOT NULL "
				+ "ORDER BY DISCOUNT_RATE";

		List<DiscountRateOrder> rateList = new ArrayList<>();
		try {
			rateList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(DiscountRateOrder.class), orderNo);
		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return rateList;
	}

	@Override
	public List<Product> findProductOrderDetailByOrderNo(String orderNo) {

		String baseSql = "WITH SeqNoProducts AS ( "
				+ "SELECT PD.PRODUCT_ID, PD.PRODUCT_NAME AS PRODUCT_NAME, PY.PRODUCT_TYPE_ID, PY.PRODUCT_TYPE_NAME, R.SEQ_NO, "
				+ "ROW_NUMBER() OVER (PARTITION BY PD.PRODUCT_ID ORDER BY R.SEQ_NO ASC) AS RowNum "
				+ "FROM CMY_DEMAND_ORDER_D_RATE R "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD "
				+ "ON PD.PRODUCT_NAME = LEFT(R.ITEM_CODE, 6) "
				+ "LEFT JOIN CM_MAS_PRODUCT_TYPE PY "
				+ "ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID "
				+ "WHERE R.ORDER_NO = ? ) "
				+ "SELECT SEQ_NO, PRODUCT_ID, PRODUCT_NAME, PRODUCT_TYPE_ID, PRODUCT_TYPE_NAME "
				+ "FROM SeqNoProducts "
				+ "WHERE RowNum = 1 "
				+ "ORDER BY SEQ_NO ASC ";

		List<Product> productList = new ArrayList<>();
		try {
			productList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Product.class), orderNo);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productList;
	}

	@Override
	public List<Product> findTempCalProductByRefIdAndCheckQty(String refId) {

		String baseSql = "SELECT DISTINCT PD.PRODUCT_ID ,PD.PRODUCT_NAME AS PRODUCT_NAME, PY.PRODUCT_TYPE_ID, PY.PRODUCT_TYPE_NAME   "
				+ "FROM TEMP_CMY_DEMAND_ORDER_D_RATE R "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_NAME  = LEFT(R.ITEM_CODE, 6) "
				+ "LEFT JOIN CM_MAS_PRODUCT_TYPE PY ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID "
				+ "WHERE R.REF_ID = ? AND R.CHECK_STOCK = '1' ";

		List<Product> productList = new ArrayList<>();
		try {
			productList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Product.class), refId);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productList;
	}

	@Override
	public List<ProductDetail> findProductDetailByOrderNoAndDiscountRateAndProductId(String orderNo,
			Integer discountRate, Integer productId) {
		StringBuilder baseSql = new StringBuilder(
				"SELECT DISTINCT SUBSTRING(R.ITEM_CODE, 9, 2) AS COLOR, COALESCE(IM.FILE_PATH, NULL) AS FILE_PATH, R.CHECK_STOCK "
						+ "FROM CMY_DEMAND_ORDER_D_RATE R "
						+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_NAME = LEFT(R.ITEM_CODE, 6) "
						+ "LEFT JOIN CM_PRODUCT_IMAGES IM ON IM.PRODUCT_ID = PD.PRODUCT_ID "
						+ "AND IM.IMAGE_HEAD = '1' "
						+ "AND IM.FLAG_DEL = '0' "
						+ "WHERE R.ORDER_NO = ? "
						+ "AND PD.PRODUCT_ID = ? ");

		List<Object> params = new ArrayList<>();
		params.add(orderNo);
		params.add(productId);

		if (discountRate != null) {
			baseSql.append("AND R.DISCOUNT_RATE = ? ");
			params.add(discountRate);
		}

		List<ProductDetail> productDetailList = new ArrayList<>();
		try {
			productDetailList = jdbcTemplate.query(baseSql.toString(), new BeanPropertyRowMapper<>(ProductDetail.class),
					params.toArray());
		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productDetailList;
	}

	@Override
	public List<ProductDetail> findProductDetailByRefIdAndDiscountRateAndProductIdAndCheckStock(String refId,
			Integer discountRate, Integer productId) {
		StringBuilder baseSql = new StringBuilder(
				"SELECT DISTINCT SUBSTRING(R.ITEM_CODE, 9, 2) AS COLOR, COALESCE(IM.FILE_PATH, NULL) AS FILE_PATH, R.CHECK_STOCK "
						+ "FROM CMY_DEMAND_ORDER_D_RATE R "
						+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_NAME = LEFT(R.ITEM_CODE, 6) "
						+ "LEFT JOIN CM_PRODUCT_IMAGES IM ON IM.PRODUCT_ID = PD.PRODUCT_ID "
						+ "AND IM.IMAGE_HEAD = '1' "
						+ "AND IM.FLAG_DEL = '0' "
						+ "WHERE R.REF_ID = ? "
						+ "AND R.CHECK_STOCK > 0 "
						+ "AND PD.PRODUCT_ID = ? ");

		List<Object> params = new ArrayList<>();
		params.add(refId);
		params.add(productId);

		if (discountRate != null) {
			baseSql.append("AND R.DISCOUNT_RATE = ? ");
			params.add(discountRate);
		}

		List<ProductDetail> productDetailList = new ArrayList<>();
		try {
			productDetailList = jdbcTemplate.query(baseSql.toString(), new BeanPropertyRowMapper<>(ProductDetail.class),
					params.toArray());
		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productDetailList;
	}

	@Override
	public List<ProductDetail> findTempProductDetailByRefIdAndDiscountRateAndProductId(String refId,
			Integer discountRate, Integer productId) {
		StringBuilder baseSql = new StringBuilder(
				"SELECT DISTINCT SUBSTRING(R.ITEM_CODE, 9, 2) AS COLOR, COALESCE(IM.FILE_PATH, NULL) AS FILE_PATH "
						+ "FROM TEMP_CMY_DEMAND_ORDER_D_RATE R "
						+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_NAME = LEFT(R.ITEM_CODE, 6) "
						+ "LEFT JOIN CM_PRODUCT_IMAGES IM ON IM.PRODUCT_ID = PD.PRODUCT_ID "
						+ "AND IM.IMAGE_HEAD = '1' "
						+ "AND IM.FLAG_DEL = '0' " + "WHERE R.REF_ID = ? " + "AND CHECK_STOCK = '1' "
						+ "AND PD.PRODUCT_ID = ? ");

		List<Object> params = new ArrayList<>();
		params.add(refId);
		params.add(productId);

		if (discountRate != null) {
			baseSql.append("AND R.DISCOUNT_RATE = ? ");
			params.add(discountRate);
		}

		List<ProductDetail> productDetailList = new ArrayList<>();
		try {
			productDetailList = jdbcTemplate.query(baseSql.toString(), new BeanPropertyRowMapper<>(ProductDetail.class),
					params.toArray());
		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productDetailList;
	}

	@Override
	public List<CartItemDiscountRate> findTempProductDetailByRefIdAndDiscountRateAndProductIdAndColor(String refId,
			Integer discountRate, Integer productId, String color) {
		String baseSql = "WITH DEMAND_ITEM_DATA AS ( "
				+ "SELECT DISTINCT R.ORDER_NO,VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP "
				+ ",VPM.COLOR_SAP , COUNT(R.CHECK_QTY) AS QTY ,D.PRICE_INCVAT AS priceIncVat, D.PRICE_EXCVAT AS priceExcVat , R.DISCOUNT_RATE, "
				+ "(D.PRICE_EXCVAT * R.DISCOUNT_RATE / 100) AS DISCOUNT_PRICE , R.CHECK_STOCK, R.REF_ID "
				+ "FROM TEMP_CMY_DEMAND_ORDER_D_RATE R "
				+ "LEFT JOIN VIEW_PRODUCT_MASTER VPM ON VPM.ITEM_CODE = R.ITEM_CODE "
				+ "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = R.ORDER_NO AND D.STYLE = LEFT(R.ITEM_CODE, 6) "
				+ "AND D.CUP = VPM.CUP AND D.SIZE = VPM.SIZE AND D.COLOR = SUBSTRING(R.ITEM_CODE ,9 ,2) "
				+ "GROUP BY R.ORDER_NO,VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP,D.PRICE_EXCVAT ,D.PRICE_INCVAT, "
				+ "R.DISCOUNT_RATE ,VPM.COLOR_SAP ,R.CHECK_STOCK, R.REF_ID ) "
				+ "SELECT SEQ_NO ,CUP,CUP_SAP ,[SIZE], SIZE_SAP , QTY ,priceIncVat, priceExcVat ,DISCOUNT_PRICE, DISCOUNT_RATE , (priceExcVat - DISCOUNT_PRICE) AS TOTAL_PRICE, REF_ID "
				+ "FROM DEMAND_ITEM_DATA "
				+ "WHERE REF_ID = ? AND DISCOUNT_RATE = ? AND CHECK_STOCK = '1' AND PRODUCT_ID = ? AND COLOR_SAP = ? ";

		List<CartItemDiscountRate> cartList = new ArrayList<>();
		try {
			cartList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(CartItemDiscountRate.class), refId,
					discountRate, productId, color);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return cartList;
	}

	@Override
	public List<CartItemDiscountRate> findCartItemByOrderNoAndDiscountRateAndProductIdAndColor(String orderNo,
			Integer discountRate, Integer productId, String color) {
		String baseSql = "WITH DEMAND_ITEM_DATA AS ( "
				+ "SELECT DISTINCT R.ORDER_NO,VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP "
				+ ",VPM.COLOR_SAP ,SOD.NET_VALUE AS PRICE_SAP, SOD.SUB_TOTAL AS TOTAL_SAP, COUNT(R.CHECK_QTY) AS QTY ,D.PRICE_INCVAT AS priceIncVat, D.PRICE_EXCVAT AS priceExcVat, R.DISCOUNT_RATE, "
				+ "(D.PRICE_EXCVAT * R.DISCOUNT_RATE / 100) AS DISCOUNT_PRICE , R.CHECK_STOCK "
				+ "FROM CMY_DEMAND_ORDER_D_RATE R "
				+ "INNER JOIN CMY_DEMAND_ORDER_D D ON R.ORDER_NO = D.ORDER_NO AND R.D_ORDER_ID = D.D_ORDER_ID "
				+ "LEFT JOIN VIEW_PRODUCT_MASTER VPM ON VPM.ITEM_CODE = R.ITEM_CODE "
				+ "LEFT JOIN [CM_SAP_SALES_ORDER_D] SOD ON R.REF_ID = SOD.REF_ID AND VPM.ITEM_CODE =  SUBSTRING(SOD.MATERIAL , 1, LEN(VPM.ITEM_CODE)) "
				+ "GROUP BY R.ORDER_NO,VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP, SOD.NET_VALUE, SOD.SUB_TOTAL, D.PRICE_INCVAT , "
				+ "R.DISCOUNT_RATE ,VPM.COLOR_SAP ,R.CHECK_STOCK, D.PRICE_EXCVAT ) "
				+ "SELECT SEQ_NO ,CUP,CUP_SAP ,[SIZE], SIZE_SAP , QTY ,priceIncVat ,priceExcVat , PRICE_SAP, TOTAL_SAP, DISCOUNT_PRICE, DISCOUNT_RATE , (priceExcVat - DISCOUNT_PRICE) AS TOTAL_PRICE "
				+ "FROM DEMAND_ITEM_DATA "
				+ "WHERE ORDER_NO = ? AND DISCOUNT_RATE = ? AND CHECK_STOCK = '1' AND PRODUCT_ID = ? AND COLOR_SAP = ? ";

		List<CartItemDiscountRate> cartList = new ArrayList<>();
		try {
			cartList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(CartItemDiscountRate.class),
					orderNo, discountRate, productId, color);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return cartList;
	}

	@Override
	public List<CartItemDiscountRate> findCartItemByRefIdAndDiscountRateAndProductIdAndColor(String refId,
			Integer discountRate, Integer productId, String color) {
		String baseSql = "WITH DEMAND_ITEM_DATA AS ( "
				+ "SELECT DISTINCT R.ORDER_NO, R.REF_ID, VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP "
				+ ",VPM.COLOR_SAP ,SOD.NET_VALUE AS PRICE_SAP, SOD.SUB_TOTAL AS TOTAL_SAP, COUNT(R.CHECK_QTY) AS QTY ,D.PRICE_INCVAT AS priceIncVat, D.PRICE_EXCVAT AS priceExcVat, R.DISCOUNT_RATE, "
				+ "(D.PRICE_INCVAT * R.DISCOUNT_RATE / 100) AS DISCOUNT_PRICE , R.CHECK_STOCK "
				+ "FROM CMY_DEMAND_ORDER_D_RATE R "
				+ "INNER JOIN CMY_DEMAND_ORDER_D D ON R.ORDER_NO = D.ORDER_NO AND R.D_ORDER_ID = D.D_ORDER_ID "
				+ "LEFT JOIN VIEW_PRODUCT_MASTER VPM ON VPM.ITEM_CODE = R.ITEM_CODE "
				+ "LEFT JOIN [CM_SAP_SALES_ORDER_D] SOD ON R.REF_ID = SOD.REF_ID AND VPM.ITEM_CODE =  SUBSTRING(SOD.MATERIAL , 1, LEN(VPM.ITEM_CODE)) "
				+ "WHERE R.CHECK_STOCK = '1' "
				+ "GROUP BY R.ORDER_NO,R.REF_ID,VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP, SOD.NET_VALUE, SOD.SUB_TOTAL, D.PRICE_INCVAT , D.PRICE_EXCVAT, "
				+ "R.DISCOUNT_RATE ,VPM.COLOR_SAP ,R.CHECK_STOCK ) "
				+ "SELECT SEQ_NO ,CUP,CUP_SAP ,[SIZE], SIZE_SAP , QTY , PRICE_SAP, TOTAL_SAP, DISCOUNT_PRICE, DISCOUNT_RATE , (priceExcVat - DISCOUNT_PRICE) AS TOTAL_PRICE, priceIncVat, priceExcVat "
				+ "FROM DEMAND_ITEM_DATA "
				+ "WHERE REF_ID = ? AND DISCOUNT_RATE = ? AND CHECK_STOCK = '1' AND PRODUCT_ID = ? AND COLOR_SAP = ? ";

		List<CartItemDiscountRate> cartList = new ArrayList<>();
		try {
			cartList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(CartItemDiscountRate.class),
					refId, discountRate, productId, color);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return cartList;
	}

	@Override
	public List<CartItemDiscountRate> findCartItemSalesByRefIdAndDiscountRateAndProductIdAndColor(String refId,
			Integer discountRate, Integer productId, String color) {
		String baseSql = "WITH DEMAND_ITEM_DATA AS ( "
				+ "SELECT DISTINCT SOD.SALES_ITEM_ID,R.ORDER_NO, R.REF_ID, VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP "
				+ ",VPM.COLOR_SAP ,SOD.NET_VALUE AS PRICE_SAP, SOD.SUB_TOTAL AS TOTAL_SAP, SOD.[CUM_CF_QTY] AS QTY ,D.PRICE_INCVAT AS priceIncVat, D.PRICE_EXCVAT AS priceExcVat , R.DISCOUNT_RATE, "
				+ "(D.PRICE_INCVAT * R.DISCOUNT_RATE / 100) AS DISCOUNT_PRICE "
				+ "FROM CMY_DEMAND_ORDER_D_RATE R "
				+ "INNER JOIN CMY_DEMAND_ORDER_D D ON R.ORDER_NO = D.ORDER_NO AND R.D_ORDER_ID = D.D_ORDER_ID "
				+ "LEFT JOIN VIEW_PRODUCT_MASTER VPM ON VPM.ITEM_CODE = R.ITEM_CODE "
				+ "LEFT JOIN [CM_SAP_SALES_ORDER_D] SOD ON R.REF_ID = SOD.REF_ID AND VPM.ITEM_CODE =  SUBSTRING(SOD.MATERIAL , 1, LEN(VPM.ITEM_CODE)) "
				+ "WHERE R.REF_ID = ? "
				+ "GROUP BY SOD.SALES_ITEM_ID,R.ORDER_NO,R.REF_ID,VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP, SOD.[CUM_CF_QTY], SOD.NET_VALUE, SOD.SUB_TOTAL, D.PRICE_INCVAT ,D.PRICE_EXCVAT, "
				+ "R.DISCOUNT_RATE ,VPM.COLOR_SAP) "
				+ "SELECT SEQ_NO ,CUP,CUP_SAP ,[SIZE], SIZE_SAP , QTY ,priceIncVat, priceExcVat , PRICE_SAP, TOTAL_SAP, DISCOUNT_PRICE, DISCOUNT_RATE , (priceExcVat - DISCOUNT_PRICE) AS TOTAL_PRICE "
				+ "FROM DEMAND_ITEM_DATA "
				+ "WHERE REF_ID = ? AND DISCOUNT_RATE = ? AND PRODUCT_ID = ? AND COLOR_SAP = ? ";

		List<CartItemDiscountRate> cartList = new ArrayList<>();
		try {
			cartList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(CartItemDiscountRate.class), refId,
					refId, discountRate, productId, color);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return cartList;
	}

	@Override
	public List<CartItemDiscountRate> findCartItemNoCalByOrderNoAndProductIdAndColorAndCheckStock(String orderNo,
			Integer productId,
			String color, Integer checkStock) {
		String baseSql = "WITH DEMAND_ITEM_DATA AS ( "
				+ "SELECT DISTINCT R.ORDER_NO, VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP, VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP "
				+ ",VPM.COLOR_SAP , COUNT(R.CHECK_QTY) AS QTY ,D.PRICE_INCVAT AS priceIncVat, D.PRICE_EXCVAT AS priceExcVat,R.CHECK_STOCK "
				+ "FROM CMY_DEMAND_ORDER_D_RATE R "
				+ "LEFT JOIN VIEW_PRODUCT_MASTER VPM ON VPM.ITEM_CODE = R.ITEM_CODE "
				+ "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = R.ORDER_NO AND D.STYLE = LEFT(R.ITEM_CODE, 6) "
				+ "AND D.CUP = VPM.CUP AND D.SIZE = VPM.SIZE AND D.COLOR = SUBSTRING(R.ITEM_CODE ,9 ,2) "
				+ "GROUP BY R.ORDER_NO,VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP,D.PRICE_EXCVAT , D.PRICE_INCVAT, "
				+ "VPM.COLOR_SAP ,R.CHECK_STOCK ) "
				+ "SELECT SEQ_NO ,CUP,CUP_SAP ,[SIZE], SIZE_SAP , QTY ,priceIncVat, priceExcVat, CHECK_STOCK "
				+ "FROM DEMAND_ITEM_DATA "
				+ "WHERE ORDER_NO = ? AND PRODUCT_ID = ? AND COLOR_SAP = ? AND CHECK_STOCK = ?";

		List<CartItemDiscountRate> cartList = new ArrayList<>();
		try {
			cartList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(CartItemDiscountRate.class), orderNo,
					productId, color, checkStock);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return cartList;
	}

	@Override
	public List<OrderRateDTO> findOrderRateByOrderNo(String orderNo) {
		String baseSql = "SELECT * FROM CMY_DEMAND_ORDER_D_RATE "
				+ "WHERE ORDER_NO = ? AND [DISCOUNT_RATE] IS NOT NULL AND [CHECK_STOCK] > 0 ";

		List<OrderRateDTO> OrderRateList = new ArrayList<>();
		try {
			OrderRateList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(OrderRateDTO.class), orderNo);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return OrderRateList;
	}

	@Override
	public int insertToTempOrderRate(String orderNo) {
		String selectQuery = "SELECT ROW_ID, ORDER_ID, D_ORDER_ID, ORDER_NO, SEQ_NO, SEQ_NO_NEW, ITEM_CODE, "
				+ "REQ_QTY, CHECK_QTY, STOCK_QTY, ITEM_SKU, CREATED_DATE, CHECK_STOCK, "
				+ "CHECK_STOCK_ON, CHECK_STOCK_BY, DISCOUNT_RATE, DISCOUNT_ON, DISCOUNT_BY "
				+ "FROM CMY_DEMAND_ORDER_D_RATE WHERE ORDER_NO = ?";

		String insertQuery = "INSERT INTO TEMP_CMY_DEMAND_ORDER_D_RATE (ROW_ID, ORDER_ID, D_ORDER_ID, ORDER_NO, SEQ_NO, "
				+ "SEQ_NO_NEW, ITEM_CODE, REQ_QTY, CHECK_QTY, STOCK_QTY, ITEM_SKU, CREATED_DATE, "
				+ "CHECK_STOCK, CHECK_STOCK_ON, CHECK_STOCK_BY, DISCOUNT_RATE, DISCOUNT_ON, "
				+ "DISCOUNT_BY ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )";

		List<Map<String, Object>> rows = jdbcTemplate.queryForList(selectQuery, orderNo);

		int insertCount = 0;

		for (Map<String, Object> row : rows) {
			jdbcTemplate.update(insertQuery, row.get("ROW_ID"), row.get("ORDER_ID"), row.get("D_ORDER_ID"),
					row.get("ORDER_NO"), row.get("SEQ_NO"), row.get("SEQ_NO_NEW"), row.get("ITEM_CODE"),
					row.get("REQ_QTY"), row.get("CHECK_QTY"), row.get("STOCK_QTY"), row.get("ITEM_SKU"),
					row.get("CREATED_DATE"), row.get("CHECK_STOCK"), row.get("CHECK_STOCK_ON"),
					row.get("CHECK_STOCK_BY"), row.get("DISCOUNT_RATE"), row.get("DISCOUNT_ON"),
					row.get("DISCOUNT_BY"));
			insertCount++;
		}

		return insertCount;
	}

	@Override
	public int insertToTempTotalOrder(int contractId) {
		String selectQuery = "SELECT TD_ID, DISC_ID, LOT_NO, ORDER_NO, TOTAL_QTY, DISC_PER_RATE, CREATED_ON, "
				+ "CREATED_BY, CONTRACT_ID " + "FROM CM_TOTAL_DISCOUNTED WHERE CONTRACT_ID = ?";

		String insertQuery = "INSERT INTO TEMP_CM_TOTAL_DISCOUNTED (TD_ID, DISC_ID, LOT_NO, ORDER_NO, "
				+ "TOTAL_QTY, DISC_PER_RATE, CREATED_ON, CREATED_BY, CONTRACT_ID) "
				+ "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

		List<Map<String, Object>> rows = jdbcTemplate.queryForList(selectQuery, contractId);

		int insertCount = 0;

		for (Map<String, Object> row : rows) {
			insertCount += jdbcTemplate.update(insertQuery, row.get("TD_ID"), row.get("DISC_ID"), row.get("LOT_NO"),
					row.get("ORDER_NO"), row.get("TOTAL_QTY"), row.get("DISC_PER_RATE"), row.get("CREATED_ON"),
					row.get("CREATED_BY"), row.get("CONTRACT_ID"));
		}

		return insertCount;
	}

	@Override
	public int deleteByContractId(int contractId) {
		String sql = "DELETE FROM COSMY_ONLINE.dbo.TEMP_CM_TOTAL_DISCOUNTED "
				+ "WHERE CONTRACT_ID = ?";

		return jdbcTemplate.update(sql, contractId);
	}

	@Override
	public int deleteOrderRateByOrderNo(String orderNo) {
		String sql = "DELETE FROM COSMY_ONLINE.dbo.TEMP_CMY_DEMAND_ORDER_D_RATE " + "WHERE ORDER_NO = ? ";

		return jdbcTemplate.update(sql, orderNo);
	}

	@Override
	public int findContractId(String orderNo) {
		String sql = "SELECT CT.CONTRACT_ID FROM CMY_DEMAND_ORDER_H H "
				+ "LEFT JOIN CM_MAS_CUSTOMERS C ON C.CUSTOMER_ID = H.CUSTOMER_ID "
				+ "LEFT JOIN CM_MAS_COMPANY COMP ON COMP.COMPANY_ID = C.COMPANY_ID "
				+ "LEFT JOIN CM_MAS_CONTRACTS CT ON CT.COMPANY_ID = "
				+ "( CASE WHEN COMP.PARENT_COMPANY IS NOT NULL THEN COMP.PARENT_COMPANY "
				+ "ELSE COMP.COMPANY_ID END ) " + "WHERE H.ORDER_NO = ? "
				+ "AND H.ORDER_DATE BETWEEN CT.CONTRACT_START AND CT.CONTRACT_END ";

		try {
			return jdbcTemplate.queryForObject(sql, Integer.class, orderNo);
		} catch (DataAccessException e) {
			System.out.println(e);
			return 0;
		}
	}

	@Override
	public int testRunCalDiscountRate(int contractId, String orderNo, String createdBy) {
		String sql = "EXEC sp_process_cal_discount_rate @contractId = ?, @orderNo = ?, @createdBy = ?";

		try {
			return jdbcTemplate.queryForObject(sql, Integer.class, contractId, orderNo, createdBy);
		} catch (DataAccessException e) {
			System.out.println(e);
			return 0;
		}
	}

	@Override
	public int updateCalDiscountRate(String orderNo) {
		String sql = "UPDATE CMY_DEMAND_ORDER_D_RATE "
				+ "SET CMY_DEMAND_ORDER_D_RATE.DISCOUNT_RATE = TEMP.DISCOUNT_RATE, "
				+ "CMY_DEMAND_ORDER_D_RATE.DISCOUNT_ON = TEMP.DISCOUNT_ON, "
				+ "CMY_DEMAND_ORDER_D_RATE.DISCOUNT_BY = TEMP.DISCOUNT_BY "
				+ "FROM CMY_DEMAND_ORDER_D_RATE "
				+ "INNER JOIN TEMP_CMY_DEMAND_ORDER_D_RATE TEMP ON CMY_DEMAND_ORDER_D_RATE.ROW_ID = TEMP.ROW_ID "
				+ "WHERE CMY_DEMAND_ORDER_D_RATE.ORDER_NO = ?";

		try {
			return jdbcTemplate.update(sql, orderNo);
		} catch (Exception e) {
			System.out.println("Error updating discount rate: " + e.getMessage());
			return 0;
		}
	}

	@Override
	public int updateCalTotalOrder() {
		String sql = "INSERT INTO CM_TOTAL_DISCOUNTED ("
				+ "DISC_ID, LOT_NO, ORDER_NO,TOTAL_QTY,DISC_PER_RATE,CREATED_ON,CREATED_BY,CONTRACT_ID ) "
				+ "SELECT DISC_ID,LOT_NO,ORDER_NO,TOTAL_QTY,DISC_PER_RATE,CREATED_ON,CREATED_BY,CONTRACT_ID "
				+ "FROM TEMP_CM_TOTAL_DISCOUNTED AS temp "
				+ "WHERE NOT EXISTS ( "
				+ "SELECT 1 "
				+ "FROM CM_TOTAL_DISCOUNTED AS main "
				+ "WHERE main.ORDER_NO = temp.ORDER_NO "
				+ "AND main.CONTRACT_ID = temp.CONTRACT_ID "
				+ "AND main.LOT_NO = temp.LOT_NO )";
		try {
			return jdbcTemplate.update(sql);
		} catch (Exception e) {
			System.out.println("Error updating total orders: " + e.getMessage());
			return 0;
		}
	}

	// ดั้งเดิม
	@Override
	public int updateOrderDetailbyOrderNoAndEmpId(String orderNo, List<String> busName, String empId) {

		String inSql = String.join(",", Collections.nCopies(busName.size(), "?"));
		String sql = "UPDATE D "
				+ "SET D.CHECK_STOCK_BY = ?, "
				+ "D.CHECK_STOCK_ON = GETDATE() "
				+ "FROM CMY_DEMAND_ORDER_D D "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID  = D.PRODUCT_ID "
				+ "LEFT JOIN CM_MAS_BUSINESS MB ON MB.PRODCUT_TYPE_ID = PD.PRODUCT_TYPE_ID "
				+ "WHERE D.ORDER_NO = ? AND MB.BUS_NAME IN (" + inSql + ")";

		List<Object> params = new ArrayList<>();
		params.add(empId);
		params.add(orderNo);
		params.addAll(busName);

		try {
			return jdbcTemplate.update(sql, params.toArray());
		} catch (Exception e) {
			System.out.println("Error updating Order Detail: " + e.getMessage());
			return 0;
		}
	}

	@Override
	public int updateEachOrderDetailbyOrderNoAndEmpId(String orderNo, String productName, String color,
			List<String> busName, String empId) {

		String inSql = String.join(",", Collections.nCopies(busName.size(), "?"));
		String sql = "UPDATE D "
				+ "SET D.CHECK_STOCK_BY = ?, "
				+ "D.CHECK_STOCK_ON = GETDATE() "
				+ "FROM CMY_DEMAND_ORDER_D D "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID  = D.PRODUCT_ID "
				+ "LEFT JOIN CM_MAS_PRODGRP_CODE PC ON PC.PRODUCT_TYPE_ID = PC.PRODUCT_TYPE_ID AND PC.PRODGRP_CODE = LEFT(PD.PRODUCT_NAME , 3 ) "
				+ "WHERE D.ORDER_NO = ? AND D.STYLE = ? AND D.COLOR = ? AND PC.BUS_NAME IN (" + inSql + ")";

		List<Object> params = new ArrayList<>();
		params.add(empId);
		params.add(orderNo);
		params.add(productName);
		params.add(color);
		params.addAll(busName);

		try {
			return jdbcTemplate.update(sql, params.toArray());
		} catch (Exception e) {
			System.out.println("Error updating Order Detail: " + e.getMessage());
			return 0;
		}
	}

	@Override
	public Page<OrderDTO> findAllCheckStock(List<String> busName, Integer stepId, Pageable pageable) {

		String inSql = String.join(",", Collections.nCopies(busName.size(), "?"));

		String baseSql = "WITH StockData AS ( " + "SELECT LEFT(item_code, 10) AS ITEM_CODE, "
				+ "LEFT(item_code, 6) AS ITEM_STYLE, " + "SUBSTRING(item_code, 7, 1) AS ITEM_CUP, "
				+ "SUBSTRING(item_code, 8, 1) AS ITEM_SIZE, " + "SUBSTRING(item_code, 9, 2) AS ITEM_COLOR, "
				+ "SUM(site_BGK5) AS STOCK_QTY_BGK5, " + "SUM(site_040) AS STOCK_QTY_G "
				+ "FROM dbo.CM_ITEM_SKU_ORIGINAL " + "GROUP BY LEFT(item_code, 10), " + "SUBSTRING(item_code, 7, 1), "
				+ "SUBSTRING(item_code, 9, 2), " + "LEFT(item_code, 6), " + "SUBSTRING(item_code, 8, 1) " + "), "
				+ "DemandData AS ( "
				+ "SELECT H.ORDER_NO, H.ORDER_DATE, D.REQ_QTY, H.STEP_ID, D.[STYLE], D.CUP, D.[SIZE], D.COLOR, (D.REQ_QTY * C.PRICE_EXCVAT) AS PRICE, "
				+ "C.CUP_SAP, C.SIZE_SAP " + "FROM CMY_DEMAND_ORDER_H H "
				+ "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO "
				+ "LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] AND C.PRODUCT_ID = D.PRODUCT_ID "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID = D.PRODUCT_ID "
				+ "LEFT JOIN CM_MAS_PRODUCT_TYPE PY ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID "
				+ "LEFT JOIN CM_MAS_BUSINESS MB ON MB.PRODCUT_TYPE_ID = PY.PRODUCT_TYPE_ID "
				+ "WHERE H.STATUS_ID = 'A' AND MB.BUS_NAME IN (" + inSql + ") AND D.CHECK_STOCK_BY IS NULL "
				+ "GROUP BY H.ORDER_NO, H.ORDER_DATE, D.REQ_QTY, H.STEP_ID, D.[STYLE], D.CUP, D.[SIZE], D.COLOR, C.CUP_SAP, C.SIZE_SAP, C.PRICE_EXCVAT "
				+ "), "
				+ "OrderData AS (SELECT DISTINCT D.ORDER_NO, D.ORDER_DATE, D.CUP, D.[STYLE], D.SIZE, D.COLOR, S.ITEM_STYLE, D.PRICE, "
				+ "S.ITEM_CUP, S.ITEM_SIZE, S.ITEM_COLOR, D.REQ_QTY, S.STOCK_QTY_BGK5, S.STOCK_QTY_G, D.STEP_ID, "
				+ "CASE WHEN D.REQ_QTY > S.STOCK_QTY_BGK5 THEN D.REQ_QTY - S.STOCK_QTY_BGK5 ELSE 0 END AS overReqQty "
				+ "FROM DemandData D "
				+ "LEFT JOIN StockData S ON S.ITEM_STYLE = D.[STYLE] AND S.ITEM_CUP = D.CUP AND S.ITEM_SIZE = D.SIZE_SAP AND S.ITEM_COLOR = D.COLOR "
				+ ") "
				+ "SELECT O.ORDER_NO, O.ORDER_DATE, SUM(O.REQ_QTY) AS REQ_QTY, SUM(O.overReqQty) AS overReqQty, O.STEP_ID, SUM(O.PRICE) AS TOTAL_PRICE "
				+ "FROM OrderData O WHERE O.STEP_ID = ? " + " GROUP BY O.ORDER_NO, O.ORDER_DATE, O.STEP_ID "
				+ "ORDER BY O.ORDER_DATE ASC OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

		List<Object> params = new ArrayList<>();
		params.addAll(busName);
		params.add(stepId);
		params.add(pageable.getOffset());
		params.add(pageable.getPageSize());

		List<OrderDTO> orderList = new ArrayList<>();
		try {
			orderList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(OrderDTO.class), params.toArray());
		} catch (DataAccessException e) {
			System.out.println(e);
		}

		String countSql = "SELECT COUNT(DISTINCT H.ORDER_NO) " + "FROM CMY_DEMAND_ORDER_H H "
				+ "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO "
				+ "LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] AND C.PRODUCT_ID = D.PRODUCT_ID "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID = D.PRODUCT_ID "
				+ "LEFT JOIN CM_MAS_PRODUCT_TYPE PY ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID "
				+ "LEFT JOIN CM_MAS_BUSINESS MB ON MB.PRODCUT_TYPE_ID = PY.PRODUCT_TYPE_ID "
				+ "WHERE H.STEP_ID = ? AND H.STATUS_ID = 'A' AND MB.BUS_NAME IN (" + inSql
				+ ") AND D.CHECK_STOCK_BY IS NULL ";

		List<Object> countParams = new ArrayList<>();
		countParams.add(stepId);
		countParams.addAll(busName);

		int total = jdbcTemplate.queryForObject(countSql, Integer.class, countParams.toArray());

		return new PageImpl<>(orderList, pageable, total);
	}

	@Override
	public ResponseDTO processUpdateStockByOrderNo(String orderNo) {
		String sSql = "EXEC sp_process_update_stock_by_order ?";

		ResponseDTO response = new ResponseDTO();
		try {
			jdbcTemplate.update(sSql, orderNo);
			response.setMessage("Success");
		} catch (DataAccessException e) {
			System.out.println(e.getMessage());
			response.setMessage("Fail");
		}
		return response;
	}

	@Override
	public ResponseDTO processUpdateStockByItemStyle(String mat_sku_6) {
		String sSql = "EXEC sp_process_update_stock_by_sku ?";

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

	@Override
	public ResponseDTO processUpdateStockAll() {
		String sSql = "EXEC sp_process_update_stock";

		ResponseDTO response = new ResponseDTO();
		try {
			jdbcTemplate.update(sSql);
			response.setMessage("Success");
		} catch (DataAccessException e) {
			System.out.println(e.getMessage());
			response.setMessage("Fail");
		}
		return response;
	}

	@Override
	public ResponseDTO processAssignStockSkuUpdate(String orderNo) {
		String sSql = "EXEC sp_process_assign_stock_sku_update ?";

		ResponseDTO response = new ResponseDTO();
		try {
			jdbcTemplate.update(sSql, orderNo);
			response.setMessage("Success");
			response.setTotalSuccess(1);
			response.setTotalFail(0);
		} catch (DataAccessException e) {
			System.out.println(e.getMessage());
			response.setMessage("Fail");
			response.setTotalFail(1);
			response.setTotalSuccess(0);
		}
		return response;
	}

	// ดั้งเดิม
	@Override
	public int insertOrderReserved(String orderNo, List<String> busNames, String empId) {
		String inSql = String.join(",", Collections.nCopies(busNames.size(), "?"));

		String sql = "WITH DEMAND_DATA AS ( " +
				"   SELECT D.STYLE, CS.CUP_SAP, CS.SIZE_SAP, D.COLOR, D.REQ_QTY " +
				"   FROM CMY_DEMAND_ORDER_D D " +
				"   LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID = D.PRODUCT_ID " +
				"   LEFT JOIN CM_MAS_CUP_SIZES CS ON CS.PRODUCT_ID = D.PRODUCT_ID AND CS.CUP = D.CUP AND CS.SIZE = D.SIZE "
				+
				"   LEFT JOIN CM_MAS_PRODUCT_TYPE PT ON PT.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID " +
				"   LEFT JOIN CM_MAS_PRODGRP_CODE PC ON PC.PRODGRP_CODE = LEFT(PD.PRODUCT_NAME, 3) " +
				"       AND PC.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID " +
				"   WHERE D.ORDER_NO = ? AND PC.BUS_NAME IN (" + inSql + ") " +
				"), " +
				"STOCK_DATA AS ( " +
				"   SELECT ISO.item_code, LEFT(ISO.item_code, 6) AS STYLE, " +
				"          SUBSTRING(ISO.item_code, 7, 1) AS CUP_SAP, " +
				"          SUBSTRING(ISO.item_code, 8, 1) AS SIZE_SAP, " +
				"          SUBSTRING(ISO.item_code, 9, 2) AS COLOR, " +
				"          ROW_NUMBER() OVER (PARTITION BY LEFT(ISO.item_code, 6), " +
				"                                        SUBSTRING(ISO.item_code, 7, 1), " +
				"                                        SUBSTRING(ISO.item_code, 8, 1), " +
				"                                        SUBSTRING(ISO.item_code, 9, 2) " +
				"                      ORDER BY ISO.item_code ASC) AS rn " +
				"   FROM CM_ITEM_SKU_ORIGINAL ISO " +
				"   WHERE ISO.site_BGK5 != 0 " +
				") " +
				"INSERT INTO CM_TOTAL_REQUIRED_LIST (ORDER_NO, ITEM_CODE, ORDER_RESERVED, CREATED_ON, CREATED_BY) " +
				"SELECT ?, SD.item_code, DD.REQ_QTY, GETDATE(), ? " +
				"FROM DEMAND_DATA DD " +
				"LEFT JOIN STOCK_DATA SD " +
				"   ON SD.STYLE = DD.STYLE " +
				"   AND SD.CUP_SAP = DD.CUP_SAP " +
				"   AND SD.SIZE_SAP = DD.SIZE_SAP " +
				"   AND SD.COLOR = DD.COLOR " +
				"WHERE SD.rn = 1 " +
				"ORDER BY SD.item_code ASC";

		List<Object> params = new ArrayList<>();
		params.add(orderNo);
		params.addAll(busNames);
		params.add(orderNo);
		params.add(empId);

		try {
			return jdbcTemplate.update(sql, params.toArray());
		} catch (Exception e) {
			System.out.println("Error inserting Order Reserved: " + e.getMessage());
			return 0;
		}
	}

	@Override
	public int insertEachOrderReserved(String orderNo, String productName, String color, List<String> busNames,
			String empId) {
		String inSql = String.join(",", Collections.nCopies(busNames.size(), "?"));

		String sql = "WITH DEMAND_DATA AS ( " +
				"   SELECT D.STYLE, CS.CUP_SAP, CS.SIZE_SAP, D.COLOR, D.REQ_QTY " +
				"   FROM CMY_DEMAND_ORDER_D D " +
				"   LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID = D.PRODUCT_ID " +
				"   LEFT JOIN CM_MAS_CUP_SIZES CS ON CS.PRODUCT_ID = D.PRODUCT_ID AND CS.CUP = D.CUP AND CS.SIZE = D.SIZE "
				+
				"   LEFT JOIN CM_MAS_PRODUCT_TYPE PT ON PT.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID " +
				"   LEFT JOIN CM_MAS_PRODGRP_CODE PC ON PC.PRODGRP_CODE = LEFT(PD.PRODUCT_NAME, 3) " +
				"       AND PC.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID " +
				"   WHERE D.ORDER_NO = ? AND D.STYLE = ? AND D.COLOR = ? AND PC.BUS_NAME IN (" + inSql + ") " +
				"), " +
				"STOCK_DATA AS ( " +
				"   SELECT ISO.item_code, LEFT(ISO.item_code, 6) AS STYLE, " +
				"          SUBSTRING(ISO.item_code, 7, 1) AS CUP_SAP, " +
				"          SUBSTRING(ISO.item_code, 8, 1) AS SIZE_SAP, " +
				"          SUBSTRING(ISO.item_code, 9, 2) AS COLOR, " +
				"          ROW_NUMBER() OVER (PARTITION BY LEFT(ISO.item_code, 6), " +
				"                                        SUBSTRING(ISO.item_code, 7, 1), " +
				"                                        SUBSTRING(ISO.item_code, 8, 1), " +
				"                                        SUBSTRING(ISO.item_code, 9, 2) " +
				"                      ORDER BY ISO.item_code ASC) AS rn " +
				"   FROM CM_ITEM_SKU_ORIGINAL ISO " +
				"   WHERE ISO.site_BGK5 != 0 " +
				") " +
				"INSERT INTO CM_TOTAL_REQUIRED_LIST (ORDER_NO, STYLE, COLOR, ITEM_CODE, ORDER_RESERVED, CREATED_ON, CREATED_BY) "
				+
				"SELECT ?, ?, ?, SD.item_code, DD.REQ_QTY, GETDATE(), ? " +
				"FROM DEMAND_DATA DD " +
				"LEFT JOIN STOCK_DATA SD " +
				"   ON SD.STYLE = DD.STYLE " +
				"   AND SD.CUP_SAP = DD.CUP_SAP " +
				"   AND SD.SIZE_SAP = DD.SIZE_SAP " +
				"   AND SD.COLOR = DD.COLOR " +
				"WHERE SD.rn = 1 " +
				"ORDER BY SD.item_code ASC";

		List<Object> params = new ArrayList<>();
		params.add(orderNo);
		params.add(productName);
		params.add(color);
		params.addAll(busNames);
		params.add(orderNo);
		params.add(productName);
		params.add(color);
		params.add(empId);

		try {
			return jdbcTemplate.update(sql, params.toArray());
		} catch (Exception e) {
			System.out.println("Error inserting Order Reserved: " + e.getMessage());
			return 0;
		}
	}

	@Override
	public int insertToTempDiscountRate(int contractId) {

		String selectQuery = "SELECT DISC_ID, LOT_NO, DISC_SEQ_ID, DISC_SEQ_CYCLE, CONTRACT_ID, DISC_MIN_ITEM_QTY, "
				+ "DISC_MAX_ITEM_QTY, DISC_PER_RATE ,ACTIVE "
				+ "FROM CM_MAS_DISCOUNTRATES WHERE CONTRACT_ID = ?";

		String insertQuery = "INSERT INTO TEMP_CM_MAS_DISCOUNTRATES (DISC_ID, LOT_NO, DISC_SEQ_ID,  "
				+ "DISC_SEQ_CYCLE, CONTRACT_ID, DISC_MIN_ITEM_QTY, DISC_MAX_ITEM_QTY,DISC_PER_RATE,ACTIVE )  "
				+ "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

		List<Map<String, Object>> rows = jdbcTemplate.queryForList(selectQuery, contractId);

		int insertCount = 0;

		for (Map<String, Object> row : rows) {

			insertCount += jdbcTemplate.update(insertQuery, row.get("DISC_ID"), row.get("LOT_NO"),
					row.get("DISC_SEQ_ID"), row.get("DISC_SEQ_CYCLE"), row.get("CONTRACT_ID"),
					row.get("DISC_MIN_ITEM_QTY"),
					row.get("DISC_MAX_ITEM_QTY"), row.get("DISC_PER_RATE"), row.get("ACTIVE"));
		}

		return insertCount;
	}

	@Override
	public int deleteTempDiscountRateByContractId(int contractId) {
		String sql = "DELETE FROM COSMY_ONLINE.dbo.TEMP_CM_MAS_DISCOUNTRATES " + "WHERE CONTRACT_ID = ? ";

		return jdbcTemplate.update(sql, contractId);
	}

	@Override
	public int updateActiveDiscountRateByContractId(int contractId) {
		String sql = "UPDATE CM_MAS_DISCOUNTRATES "
				+ "SET CM_MAS_DISCOUNTRATES.ACTIVE = TEMP_CM_MAS_DISCOUNTRATES.ACTIVE"
				+ "FROM CM_MAS_DISCOUNTRATES"
				+ "INNER JOIN TEMP_CM_MAS_DISCOUNTRATES "
				+ "ON CM_MAS_DISCOUNTRATES.DISC_ID = TEMP_CM_MAS_DISCOUNTRATES.DISC_ID"
				+ "WHERE CM_MAS_DISCOUNTRATES.CONTRACT_ID = ? ";

		try {
			return jdbcTemplate.update(sql, contractId);
		} catch (Exception e) {
			System.out.println("Error update Discount rate : " + e.getMessage());
			return 0;
		}
	}

	@Override
	public List<Product> findProductByOrderNoAndCheckQty(String orderNo) {
		// TODO Auto-generated method stub
		// ทำขึ้นมาเฉยๆ เพื่อไม่ให้ throw
		List<Product> list = new ArrayList<>();
		return list;
		// throw new UnsupportedOperationException("Unimplemented method
		// 'findProductByOrderNoAndCheckQty'");
	}

	@Override
	public int deleteByOrderNoAndContractId(String orderNo, int contractId) {
		// TODO Auto-generated method stub
		throw new UnsupportedOperationException("Unimplemented method 'deleteByOrderNoAndContractId'");
	}

	public List<OrderSAPInfo> findOrderSAPInfomationByOrderNo(String orderNo) {

		String baseSql = "SELECT [ORDER_ID], "
				+ "[ORDER_NO], "
				+ "[ORDER_DATE], "
				+ "[CUSTOMER_ID], "
				+ "[STEP_ID], "
				+ "[STATUS_ID], "
				+ "[TOTAL_REQ_QTY], "
				+ "[TOTAL_ORDER_AMT_EXCVAT], "
				+ "[TOTAL_ORDER_AMT_INCVAT] "
				+ "FROM [dbo].[CMY_DEMAND_ORDER_H] "
				+ "WHERE [STEP_ID] >= 24 "
				+ "AND [ORDER_NO] = ? ";

		List<OrderSAPInfo> orderList = new ArrayList<>();

		try {
			orderList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(OrderSAPInfo.class),
					new Object[] {
							orderNo
					});

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return orderList;
	}

	@Override
	public List<DetailSAPData> findOrderDetailSAPDataByOrderNo(String orderNo) {
		String baseSql = "SELECT [ORDER_NO], "
				+ "[DISCOUNT_RATE], "
				+ "[SALES_ORDER_NO], "
				+ "[SALES_ORDER_DATE], "
				+ "[DELIVERY_NO], "
				+ "[DELIVERY_DATE], "
				+ "[BILLING_NO], "
				+ "[BILLING_DATE] "
				+ "FROM [CM_SAP_SALES_ORDER_H] "
				+ "WHERE [ORDER_NO] = ? ";

		List<DetailSAPData> orderList = new ArrayList<>();

		try {
			orderList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(DetailSAPData.class),
					new Object[] {
							orderNo
					});

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return orderList;
	}

	@Override
	public SalesOrderRequestDTO findOrderSalesDataHeadRequestByOrderNo(String orderNo, Double discountRate) {
		String baseSql = "SELECT * FROM [dbo].[VIEW_CMY_SALES_H_RQ] "
				+ "WHERE [ord_no] = ? ";

		SalesOrderRequestDTO orderH = new SalesOrderRequestDTO();

		try {
			orderH = jdbcTemplate.queryForObject(baseSql, new BeanPropertyRowMapper<>(SalesOrderRequestDTO.class),
					new Object[] {
							orderNo
					});

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return orderH;
	}

	@Override
	public List<SalesOrderItemDTO> findOrderSalesDataDetailRequestByRefId(String refId, Double discountRate) {
		String baseSql = "SELECT * FROM [dbo].[VIEW_CMY_SALES_D_RQ] "
				+ "WHERE [REF_ID] = ? AND [DISCOUNT_RATE] = ?";

		List<SalesOrderItemDTO> itemList = new ArrayList<>();

		try {
			itemList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(SalesOrderItemDTO.class),
					new Object[] {
							refId, discountRate
					});

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return itemList;
	}

	@Override
	public int updateStepFlow(int stepId, String orderNo, String empId) {
		String sql = "UPDATE [CMY_DEMAND_ORDER_H] "
				+ "SET [STEP_ID] = ?, "
				+ "[UPDATED_BY] = ?, "
				+ "[UPDATED_DATE] = GETDATE() "
				+ "WHERE [ORDER_NO] = ? ";

		List<Object> params = new ArrayList<>();
		params.add(stepId);
		params.add(empId);
		params.add(orderNo);

		try {
			return jdbcTemplate.update(sql, params.toArray());
		} catch (Exception e) {
			System.out.println("Error update Step Create-Bill : " + e.getMessage());
			return 0;
		}
	}

	@Override
	public List<StockItem> findStockItemByProductNameAndCupAndSizeAndColor(String productName, String cup, String size,
			String color) {
		String baseSql = "WITH stockData AS (SELECT LEFT(item_code, 10) AS ITEM_CODE, LEFT(item_code, 6) AS ITEM_STYLE, "
				+ "SUBSTRING(item_code, 7, 1) AS ITEM_CUP, SUBSTRING(item_code, 8, 1) AS ITEM_SIZE, SUBSTRING(item_code, 9, 2) AS ITEM_COLOR, "
				+ "site_BGK5 AS STOCK_QTY_BGK5, site_040 AS STOCK_QTY_G , SUBSTRING(item_code, 11, 13) AS LOT "
				+ "FROM CM_ITEM_SKU_ORIGINAL " + "WHERE site_BGK5 != '0' "
				+ "GROUP BY LEFT(item_code, 10), SUBSTRING(item_code, 7, 1), SUBSTRING(item_code, 9, 2), LEFT(item_code, 6), "
				+ "SUBSTRING(item_code, 8, 1), SUBSTRING(item_code, 11, 13) ,site_BGK5 ,site_040) "
				+ "SELECT ITEM_STYLE, ITEM_CUP, ITEM_SIZE , ITEM_COLOR,STOCK_QTY_BGK5, STOCK_QTY_G, LOT "
				+ "FROM stockData " + "WHERE ITEM_STYLE = ? AND ITEM_CUP = ? AND ITEM_SIZE = ? AND ITEM_COLOR = ? ";

		List<StockItem> stockList = new ArrayList<>();
		try {
			stockList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(StockItem.class), productName, cup,
					size, color);
		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return stockList;
	}

	@Override
	public TotalOrderWaitCreateSales getCountTotalOrderDataWaitCreateSales() {
		String baseSql = "SELECT  "
				+ "( SELECT COUNT(ORDER_ID) FROM [dbo].[CMY_DEMAND_ORDER_H] WHERE STEP_ID = 24 ) AS totalWaitSales, "
				+ "( SELECT  COUNT(ORDER_ID) FROM [dbo].[CMY_DEMAND_ORDER_H] WHERE STEP_ID = 35 ) AS totalCreateSucc, "
				+ "( SELECT  COUNT(ORDER_ID) FROM [dbo].[CMY_DEMAND_ORDER_H] WHERE STEP_ID > 24 AND STEP_ID < 35 ) AS totalCreateErr ";

		TotalOrderWaitCreateSales countord = new TotalOrderWaitCreateSales();

		try {
			countord = jdbcTemplate.queryForObject(baseSql,
					new BeanPropertyRowMapper<>(TotalOrderWaitCreateSales.class),
					new Object[] {
					});

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return countord;
	}

	@Override
	public List<SaleOrderPrintPackingDTO> findPackingItemsByOrderNoAndSalesOrderNo(String startDate, String endDate,
			String search, int pageNo, int rowsPerPage) {
		List<SaleOrderPrintPackingDTO> orderList = new ArrayList<>();

		String checkSalesOrderSql = """
				    SELECT COUNT(1)
				    FROM COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_H
				    WHERE SALES_ORDER_NO LIKE ?
				""";

		try {
			String sql;
			Object[] params;

			boolean isSearchSalesOrderNo = false;

			if (search != null && !search.trim().isEmpty()) {
				Integer count = jdbcTemplate.queryForObject(
						checkSalesOrderSql,
						new Object[] { "%" + search.trim() + "%" },
						Integer.class);
				isSearchSalesOrderNo = count != null && count > 0;
			}

			int offset = pageNo * rowsPerPage;

			if (isSearchSalesOrderNo) {
				sql = """
						     SELECT
						       H.ORDER_NO AS orderno,
												        (
												            SELECT STRING_AGG(so.SALES_ORDER_NO, ', ')
												            FROM (
												                SELECT DISTINCT SALES_ORDER_NO
												                FROM COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_H
												                WHERE ORDER_NO = H.ORDER_NO
												            ) so
												        ) AS salesorderno,
												      SUBSTRING(MIN(D.MATERIAL), 1, 7) AS productcode,
												         SUM(D.CUM_CF_QTY) AS qty,
												        MIN(H.BILLING_DATE) AS billingdate
						  FROM COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_H H
						  JOIN COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_D D ON H.ORDER_NO = D.ORDER_NO AND H.SALES_ID = D.SALES_ID
						  JOIN COSMY_ONLINE.dbo.CMY_DEMAND_ORDER_H DH ON H.ORDER_NO = DH.ORDER_NO AND DH.STEP_ID >= 50 AND DH.STEP_ID != 99
						  JOIN COSMY_ONLINE.dbo.CM_MAS_PRODUCTS P ON LEFT(D.MATERIAL, 6) = P.PRODUCT_NAME
						  WHERE CONVERT(DATE, H.BILLING_DATE) BETWEEN ? AND ?
						   AND H.SALES_ORDER_NO LIKE ?
						  GROUP BY H.ORDER_NO
						  ORDER BY H.ORDER_NO DESC
						  OFFSET ? ROWS FETCH NEXT ? ROWS ONLY




						""";

				params = new Object[] { startDate, endDate, "%" + search.trim() + "%", offset, rowsPerPage };
			} else {
				sql = """
						SELECT
												        H.ORDER_NO AS orderno,
												        (
												            SELECT STRING_AGG(so.SALES_ORDER_NO, ', ')
												            FROM (
												                SELECT DISTINCT SALES_ORDER_NO
												                FROM COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_H
												                WHERE ORDER_NO = H.ORDER_NO
												            ) so
												        ) AS salesorderno,
												      SUBSTRING(MIN(D.MATERIAL), 1, 7) AS productcode,
												         SUM(D.CUM_CF_QTY) AS qty,
												        MIN(H.BILLING_DATE) AS billingdate

												    FROM COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_H H
												    JOIN COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_D D ON H.ORDER_NO = D.ORDER_NO AND H.SALES_ID = D.SALES_ID
												    JOIN COSMY_ONLINE.dbo.CMY_DEMAND_ORDER_H DH ON H.ORDER_NO = DH.ORDER_NO AND DH.STEP_ID >= 50 AND DH.STEP_ID != 99
												    JOIN COSMY_ONLINE.dbo.CM_MAS_PRODUCTS P ON LEFT(D.MATERIAL, 6) = P.PRODUCT_NAME
												    WHERE CONVERT(DATE, H.BILLING_DATE) BETWEEN ? AND ?
												    AND H.ORDER_NO LIKE ?
												    GROUP BY H.ORDER_NO
												    ORDER BY H.ORDER_NO DESC
												    OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
												""";

				params = new Object[] {
						startDate,
						endDate,
						"%" + (search != null ? search.trim() : "") + "%",
						offset,
						rowsPerPage
				};
			}

			orderList = jdbcTemplate.query(
					sql,
					params,
					new BeanPropertyRowMapper<>(SaleOrderPrintPackingDTO.class));

		} catch (DataAccessException e) {
			System.out.println("Error querying packing list: " + e.getMessage());
		}

		return orderList;
	}

	@Override
	public long countPackingItems(String startDate, String endDate, String search) {
		String checkSalesOrderSql = """
				    SELECT COUNT(1)
				    FROM COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_H
				    WHERE SALES_ORDER_NO LIKE ?
				""";

		boolean isSearchSalesOrderNo = false;

		if (search != null && !search.trim().isEmpty()) {
			Integer count = jdbcTemplate.queryForObject(
					checkSalesOrderSql,
					new Object[] { "%" + search.trim() + "%" },
					Integer.class);
			isSearchSalesOrderNo = count != null && count > 0;
		}

		String sql;
		Object[] params;

		if (isSearchSalesOrderNo) {
			sql = """
					    SELECT COUNT(DISTINCT H.ORDER_NO)
					    FROM COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_H H
					    JOIN COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_D D ON H.ORDER_NO = D.ORDER_NO AND H.SALES_ID = D.SALES_ID
					    JOIN COSMY_ONLINE.dbo.CMY_DEMAND_ORDER_H DH ON H.ORDER_NO = DH.ORDER_NO AND DH.STEP_ID >= 50 AND DH.STEP_ID != 99
					    WHERE CONVERT(DATE, H.BILLING_DATE) BETWEEN ? AND ?
					      AND H.SALES_ORDER_NO LIKE ?
					""";

			params = new Object[] { startDate, endDate, "%" + search.trim() + "%" };
		} else {
			sql = """
					    SELECT COUNT(DISTINCT H.ORDER_NO)
					    FROM COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_H H
					    JOIN COSMY_ONLINE.dbo.CM_SAP_SALES_ORDER_D D ON H.ORDER_NO = D.ORDER_NO AND H.SALES_ID = D.SALES_ID
					    JOIN COSMY_ONLINE.dbo.CMY_DEMAND_ORDER_H DH ON H.ORDER_NO = DH.ORDER_NO AND DH.STEP_ID >= 50 AND DH.STEP_ID != 99
					    WHERE CONVERT(DATE, H.BILLING_DATE) BETWEEN ? AND ?
					      AND H.ORDER_NO LIKE ?
					""";

			params = new Object[] { startDate, endDate, "%" + (search != null ? search.trim() : "") + "%" };
		}

		try {
			return jdbcTemplate.queryForObject(sql, params, Long.class);
		} catch (Exception e) {
			System.out.println("Error counting packing items: " + e.getMessage());
			return 0;
		}
	}

	@Override
	public List<SaleOrderPrintPackingDTO> findByOrderNoAndBillingDate(String orderno) {

		String sSql = "WITH numberedrows AS ( " +
				"    SELECT  " +
				"        order_no AS orderno, " +
				"        sales_order_no AS salesorderno, " +
				"        productcode, " +
				"        sizecolors, " +
				"        qty, " +
				"        billing_date, " +
				"        building, " +
				"        floor, " +
				"        FLOOR((ROW_NUMBER() OVER ( " +
				"            PARTITION BY order_no, sales_order_no, productcode  " +
				"            ORDER BY sizecolors " +
				"        ) - 1) / 4) AS row_num, " +
				"        ROW_NUMBER() OVER ( " +
				"            PARTITION BY order_no, sales_order_no, productcode  " +
				"            ORDER BY sizecolors " +
				"        ) AS sort_num " +
				"    FROM ( " +
				"        SELECT   " +
				"            h.order_no, " +
				"            h.sales_order_no, " +
				"            LEFT(d.material, 7) AS productcode, " +
				"            SUBSTRING(d.material, 8, 3) AS sizecolors, " +
				"            SUM(d.CUM_CF_QTY) AS qty,   " +
				"            CAST(h.billing_date AS DATE ) AS billing_date, " +
				"            p.building AS building, " +
				"            p.floor AS floor " +
				"        FROM cosmy_online.dbo.cm_sap_sales_order_h h  " +
				"        JOIN cosmy_online.dbo.cm_sap_sales_order_d d  " +
				"            ON h.order_no = d.order_no AND h.sales_id = d.sales_id  " +
				"        JOIN cosmy_online.dbo.cmy_demand_order_h dh  " +
				"            ON h.order_no = dh.order_no AND dh.step_id >= 50 AND dh.step_id != 99  " +
				"        JOIN cosmy_online.dbo.cm_mas_products p  " +
				"            ON LEFT(d.material, 6) = p.product_name  " +
				"        WHERE h.order_no = ? " +
				"        GROUP BY h.order_no, h.sales_order_no, LEFT(d.material, 7), SUBSTRING(d.material, 8, 3),p.building,p.floor,h.billing_date "
				+
				"    ) AS subquery1 " +
				"), " +
				"groupeddata AS ( " +
				"    SELECT  " +
				"        orderno, " +
				"        salesorderno, " +
				"        productcode, " +
				"        building, " +
				"        floor, " +
				"        billing_date AS billingdate,   " +
				"        (sort_num - 1) / 4 AS sortrow, " +
				"        MAX(CASE WHEN (sort_num - 1) % 4 = 0 THEN CONCAT(sizecolors, ' / ', qty) END) AS col1,  " +
				"        MAX(CASE WHEN (sort_num - 1) % 4 = 1 THEN CONCAT(sizecolors, ' / ', qty) END) AS col2,  " +
				"        MAX(CASE WHEN (sort_num - 1) % 4 = 2 THEN CONCAT(sizecolors, ' / ', qty) END) AS col3,  " +
				"        MAX(CASE WHEN (sort_num - 1) % 4 = 3 THEN CONCAT(sizecolors, ' / ', qty) END) AS col4,  " +
				"        SUM(qty) AS total_qty, " +
				"        FORMAT(GETDATE(), 'dd/MM/yyyy HH:mm:ss', 'th-TH') AS timestamp " +
				"    FROM numberedrows " +
				"    GROUP BY  " +
				"        orderno, " +
				"        salesorderno, " +
				"        productcode, " +
				"        billing_date, " +
				"        building, " +
				"        floor, " +
				"        (sort_num - 1) / 4 " +
				") " +
				"SELECT  " +
				"    orderno, " +
				"    salesorderno, " +
				"    productcode, " +
				"    ISNULL(col1, '') AS col1, " +
				"    ISNULL(col2, '') AS col2, " +
				"    ISNULL(col3, '') AS col3, " +
				"    ISNULL(col4, '') AS col4, " +
				"    sortrow, " +
				"    CASE  " +
				"        WHEN sortrow = 0 THEN SUM(total_qty) OVER (PARTITION BY orderno, salesorderno, productcode) " +
				"        ELSE NULL " +
				"    END AS qty, " +
				"    ISNULL(building, '-') AS building, " +
				"    ISNULL(floor, '-') AS floor, " +
				"    FORMAT(CONVERT(DATE, billingdate, 103), 'dd/MM/yyyy', 'th-TH') AS billingdate, " +
				"    FORMAT(GETDATE(), 'dd/MM/yyyy HH:mm:ss', 'th-TH') AS timestamp " +
				"FROM groupeddata " +
				"ORDER BY  " +
				"    orderno ASC, " +
				"    salesorderno ASC, " +
				"    productcode ASC, " +
				"    sortrow ASC;";

		List<Object> params = new ArrayList<>();
		params.add(orderno);
		List<SaleOrderPrintPackingDTO> response = new ArrayList<>();

		try {
			response = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(SaleOrderPrintPackingDTO.class),
					params.toArray());
			System.out.println(" executing query: " + response);
		} catch (DataAccessException e) {
			System.out.println("Error executing query: " + e.getMessage());
		}

		return response;
	}

	@Override
	public List<SaleOrderPrintPackingDTO> findSummaryReportOrderNo(String orderno) {

		String sSql = "SELECT " +
				"  h.order_no AS orderno, " +
				"  h.sales_order_no AS salesorderno, " +
				"  h.delivery_no AS deliveryno, " +
				"  h.billing_no AS billingno, " +
				"  h.tot_amount AS totamount, " +
				"  CAST(ROUND(h.tot_amount * 1.07, 2) AS DECIMAL(10,2)) AS total_inc_vat, " +
				"  CAST(ROUND(h.tot_amount * 0.07, 2) AS DECIMAL(10,2)) AS vat_amount, " +
				"  SUM(d.CUM_CF_QTY) AS qty, " +
				"  FORMAT(CONVERT(DATE, h.billing_date, 103), 'dd/MM/yyyy', 'th-TH') AS billingdate, " +
				"  c.cust_name AS custname, " +
				"  c.cust_surname AS custsurename, " +
				"  cp.company_name AS companyname, " +
				"  ISNULL(ad.ship_address,'-') AS shipaddress, " +
				"  ISNULL(ad.ship_district,'-') AS shipdistrict, " +
				"  ISNULL(ad.ship_province,'-') AS shipprovince " +
				"FROM cosmy_online.dbo.cm_sap_sales_order_h h " +
				"JOIN cosmy_online.dbo.cm_sap_sales_order_d d " +
				"  ON h.order_no = d.order_no AND h.sales_id = d.sales_id " +
				"JOIN cosmy_online.dbo.cmy_demand_order_h dh " +
				"  ON h.order_no = dh.order_no AND dh.step_id >= 50 AND dh.step_id != 99 " +
				"JOIN cosmy_online.dbo.cm_mas_customers c " +
				"  ON dh.customer_id = c.customer_id " +
				"JOIN cosmy_online.dbo.cm_mas_company cp " +
				"  ON cp.company_id = c.company_id " +
				"JOIN cosmy_online.dbo.cm_shipping_address ad " +
				"  ON ad.company_id = cp.company_id " +
				"WHERE h.order_no = ? " +
				"GROUP BY " +
				"  h.order_no, h.sales_order_no, h.delivery_no, h.billing_no, h.tot_amount, " +
				"  h.billing_date, c.cust_name, c.cust_surname, cp.company_name, ad.ship_address,ad.ship_district,ad.ship_province ";

		List<Object> params = new ArrayList<>();
		params.add(orderno);
		List<SaleOrderPrintPackingDTO> response = new ArrayList<>();

		try {
			response = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(SaleOrderPrintPackingDTO.class),
					params.toArray());
			System.out.println(" executing query: " + response);
		} catch (DataAccessException e) {
			System.out.println("Error executing query: " + e.getMessage());
		}

		return response;
	}

	@Override
	public List<StatusOrderDetailDTO> getStatusOrderDetail(String orderNo, List<String> busName) {

		String inSql = String.join(",", Collections.nCopies(busName.size(), "?"));
		String sql = "SELECT D.ORDER_NO, D.STYLE, D.CUP, D.SIZE, D.COLOR, D.PRODUCT_ID, D.CHECK_STOCK_BY, D.CHECK_STOCK_ON "
				+ "FROM CMY_DEMAND_ORDER_D D "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID  = D.PRODUCT_ID "
				+ "LEFT JOIN CM_MAS_BUSINESS MB ON MB.PRODCUT_TYPE_ID = PD.PRODUCT_TYPE_ID "
				+ "WHERE D.ORDER_NO = ? AND MB.BUS_NAME IN (" + inSql + ")";

		List<Object> params = new ArrayList<>();

		params.add(orderNo);
		params.addAll(busName);

		List<StatusOrderDetailDTO> statusOrderDetailList = new ArrayList<>();
		try {
			statusOrderDetailList = jdbcTemplate.query(sql, new BeanPropertyRowMapper<>(StatusOrderDetailDTO.class),
					params.toArray());
			System.out.println("statusOrderDetailList" + statusOrderDetailList);
		} catch (Exception e) {
			System.out.println("Error Get Status Order Detail: " + e.getMessage());
		}
		return statusOrderDetailList;
	}

	@Override
	public List<Product> findCalProductByOrderNoAndCheckQty(String orderNo) {
		String baseSql = "SELECT DISTINCT PD.PRODUCT_ID ,PD.PRODUCT_NAME AS PRODUCT_NAME, PY.PRODUCT_TYPE_ID, PY.PRODUCT_TYPE_NAME   "
				+ "FROM CMY_DEMAND_ORDER_D_RATE R "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_NAME  = LEFT(R.ITEM_CODE, 6) "
				+ "LEFT JOIN CM_MAS_PRODUCT_TYPE PY ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID  "
				+ "WHERE R.ORDER_NO = ? AND CHECK_STOCK = '1' ";

		List<Product> productList = new ArrayList<>();
		try {
			productList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Product.class), orderNo);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productList;
	}

	@Override
	public List<Product> findCalProductByRefIdAndCheckQty(String refId) {
		String baseSql = "SELECT DISTINCT PD.PRODUCT_ID ,PD.PRODUCT_NAME AS PRODUCT_NAME, PY.PRODUCT_TYPE_ID, PY.PRODUCT_TYPE_NAME   "
				+ "FROM CMY_DEMAND_ORDER_D_RATE R "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_NAME  = LEFT(R.ITEM_CODE, 6) "
				+ "LEFT JOIN CM_MAS_PRODUCT_TYPE PY ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID  "
				+ "WHERE R.REF_ID = ? AND CHECK_STOCK = '1' ";

		List<Product> productList = new ArrayList<>();
		try {
			productList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Product.class), refId);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productList;
	}

	@Override
	public List<String> findRefIdByOrderNoAndDiscountRate(String orderNo, Integer discountRate) {
		String sSql = "SELECT DISTINCT [REF_ID] FROM [CMY_DEMAND_ORDER_D_RATE] "
				+ "WHERE [ORDER_NO] = ? AND [DISCOUNT_RATE] = ? AND [REF_ID] IS NOT NULL";

		List<OrderRateDTO> orderrate = new ArrayList<>();
		try {
			orderrate = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(OrderRateDTO.class),
					new Object[] {
							orderNo, discountRate
					});
		} catch (DataAccessException e) {
			System.out.println(e);
		}
		List<String> list_RefId = new ArrayList<>();

		for (OrderRateDTO ref : orderrate) {
			list_RefId.add(ref.getRefId());
		}

		return list_RefId;
	}

	@Override
	public List<String> findRefIdTempByOrderNoAndDiscountRate(String orderNo, Integer discountRate) {
		String sSql = "SELECT DISTINCT REF_ID FROM TEMP_CMY_DEMAND_ORDER_D_RATE "
				+ "WHERE ORDER_NO = ? AND DISCOUNT_RATE = ? AND REF_ID IS NOT NULL ORDER BY REF_ID ASC ";

		List<OrderRateDTO> orderrate = new ArrayList<>();
		try {
			orderrate = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(OrderRateDTO.class),
					new Object[] {
							orderNo, discountRate
					});
		} catch (DataAccessException e) {
			System.out.println(e);
		}
		List<String> list_RefId = new ArrayList<>();

		for (OrderRateDTO ref : orderrate) {
			list_RefId.add(ref.getRefId());
		}

		return list_RefId;
	}

}
