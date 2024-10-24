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

import com.business.cosmy.dto.CartItem;
import com.business.cosmy.dto.CustomerDTO;
import com.business.cosmy.dto.DashboardDTO;
import com.business.cosmy.dto.OrderDTO;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.StockItem;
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
	public Page<OrderDTO> findAll(Pageable pageable) {

	    String baseSql = "WITH StockData AS ( " +
	            "SELECT LEFT(item_code, 10) AS ITEM_CODE, " +
	            "LEFT(item_code, 6) AS ITEM_STYLE, " +
	            "SUBSTRING(item_code, 7, 1) AS ITEM_CUP, " +
	            "SUBSTRING(item_code, 8, 1) AS ITEM_SIZE, " +
	            "SUBSTRING(item_code, 9, 2) AS ITEM_COLOR, " +
	            "SUM(site_BGK5) AS STOCK_QTY_BGK5, " +
	            "SUM(site_040) AS STOCK_QTY_G " +
	            "FROM dbo.CM_ITEM_SKU_ORIGINAL " +
	            "GROUP BY LEFT(item_code, 10), " +
	            "SUBSTRING(item_code, 7, 1), " +
	            "SUBSTRING(item_code, 9, 2), " +
	            "LEFT(item_code, 6), " +
	            "SUBSTRING(item_code, 8, 1) " +
	            "), " +
	            "DemandData AS ( " +
	            "SELECT H.ORDER_NO, H.ORDER_DATE, D.REQ_QTY, H.STEP_ID, D.[STYLE], D.CUP, D.[SIZE], D.COLOR, (D.REQ_QTY * C.PRICE) AS PRICE, " +
	            "C.CUP_SAP, C.SIZE_SAP " +
	            "FROM CMY_DEMAND_ORDER_H H " +
	            "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO " +
	            "LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] AND C.PRODUCT_ID = D.PRODUCT_ID " +
	            "WHERE H.STEP_ID IN ('20', '22', '24') AND H.STATUS_ID = 'A' " +
	            "GROUP BY H.ORDER_NO, H.ORDER_DATE, D.REQ_QTY, H.STEP_ID, D.[STYLE], D.CUP, D.[SIZE], D.COLOR, C.CUP_SAP, C.SIZE_SAP, C.PRICE " +
	            "), " +
	            "OrderData AS (SELECT DISTINCT D.ORDER_NO, D.ORDER_DATE, D.CUP, D.[STYLE], D.SIZE, D.COLOR, S.ITEM_STYLE, D.PRICE, " +
	            "S.ITEM_CUP, S.ITEM_SIZE, S.ITEM_COLOR, D.REQ_QTY, S.STOCK_QTY_BGK5, S.STOCK_QTY_G, D.STEP_ID, " +
	            "CASE WHEN D.REQ_QTY > S.STOCK_QTY_BGK5 THEN D.REQ_QTY - S.STOCK_QTY_BGK5 ELSE 0 END AS overReqQty " +
	            "FROM DemandData D " +
	            "LEFT JOIN StockData S ON S.ITEM_STYLE = D.[STYLE] AND S.ITEM_CUP = D.CUP AND S.ITEM_SIZE = D.SIZE_SAP AND S.ITEM_COLOR = D.COLOR " +
	            ") " +
	            "SELECT O.ORDER_NO, O.ORDER_DATE, SUM(O.REQ_QTY) AS REQ_QTY, SUM(O.overReqQty) AS overReqQty, O.STEP_ID, SUM(O.PRICE) AS TOTAL_PRICE " +
	            "FROM OrderData O " +
	            "GROUP BY O.ORDER_NO, O.ORDER_DATE, O.STEP_ID " +
	            "ORDER BY O.ORDER_DATE ASC OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";

	    List<Object> params = new ArrayList<>();
	    params.add(pageable.getOffset());
	    params.add(pageable.getPageSize());

	    List<OrderDTO> orderList = new ArrayList<>();
	    try {
	        orderList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(OrderDTO.class), params.toArray());
	    } catch (DataAccessException e) {
	        System.out.println(e);
	    }

	    String countSql = "SELECT COUNT(DISTINCT H.ORDER_NO) " +
	            "FROM CMY_DEMAND_ORDER_H H " +
	            "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO " +
	            "LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] AND C.PRODUCT_ID = D.PRODUCT_ID " +
	            "WHERE H.STEP_ID IN ('20', '22', '24') AND H.STATUS_ID = 'A'";

	    int total = jdbcTemplate.queryForObject(countSql, Integer.class);

	    return new PageImpl<>(orderList, pageable, total);
	}


	@Override
	public OrderProfile findOrderProfileByOrderNo(String orderNo) {
		String baseSql = "SELECT H.ORDER_NO ,M.CUSTOMER_ID ,M.CUST_NAME , M.CUST_SURNAME , SA.SHIP_ADDRESS , SA.SHIP_DISTRICT , "
				+ "SA.SHIP_PROVINCE , SA.SHIP_POSTCODE , SA.SHIP_PHONE , H.ORDER_DATE, H.STEP_ID " 
				+ "FROM CMY_DEMAND_ORDER_H H "
				+ "LEFT JOIN CM_MAS_CUSTOMERS M ON M.CUSTOMER_ID = H.CUSTOMER_ID "
				+ "LEFT JOIN CM_ORDER_SHIPPING_ADDRESS SA ON SA.ORDER_NO = H.ORDER_NO " 
				+ "WHERE H.ORDER_NO = ? ";

		OrderProfile response = new OrderProfile();

		try {
			response = jdbcTemplate.queryForObject(baseSql, new BeanPropertyRowMapper<>(OrderProfile.class),
					new Object[] { orderNo });
		} catch (DataAccessException e) {
			System.out.println(e);
		}

		return response;
	}

	@Override
	public List<Product> findProductByOrderNo(String orderNo) {

		String baseSql = "SELECT DISTINCT D.PRODUCT_ID ,D.[STYLE] AS PRODUCT_NAME, PY.PRODUCT_TYPE_ID, PY.PRODUCT_TYPE_NAME " 
				+ "FROM CMY_DEMAND_ORDER_H H "
				+ "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID = D.PRODUCT_ID "
				+ "LEFT JOIN CM_MAS_PRODUCT_TYPE PY ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID "
				+ "WHERE H.ORDER_NO = ? ";

		List<Product> productList = new ArrayList<>();
		try {
			productList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Product.class), orderNo);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productList;
	}

	@Override
	public List<ProductDetail> findProductDetailByOrderNoAndProductId(String orderNo, Integer productId) {
		String baseSql = "SELECT DISTINCT D.COLOR, COALESCE(IM.FILE_PATH, NULL) AS FILE_PATH  " 
				+ "FROM CMY_DEMAND_ORDER_H H "
				+ "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO "
				+ "LEFT JOIN CM_PRODUCT_IMAGES IM ON IM.PRODUCT_ID = D.PRODUCT_ID "
				+ "AND D.COLOR = IM.COLOR_CODE "
				+ "AND IM.IMAGE_HEAD = '1' "
				+ "AND IM.FLAG_DEL = '0' "
				+ "WHERE H.ORDER_NO = ? AND D.PRODUCT_ID = ? ";

		List<ProductDetail> productDetailList = new ArrayList<>();
		try {
			productDetailList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(ProductDetail.class), orderNo, productId);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return productDetailList;
	}

	@Override
	public List<CartItem> findCartItemByOrderNoAndProductIdAndColor(String orderNo, Integer productId, String color) {
	    String baseSql = 
	        "WITH StockData AS ( " +
	        "    SELECT LEFT(item_code, 10) AS ITEM_CODE, " +
	        "           LEFT(item_code, 6) AS ITEM_STYLE, " +
	        "           SUBSTRING(item_code, 7, 1) AS ITEM_CUP, " +
	        "           SUBSTRING(item_code, 8, 1) AS ITEM_SIZE, " +
	        "           SUBSTRING(item_code, 9, 2) AS ITEM_COLOR, " +
	        "           SUM(site_BGK5) AS STOCK_QTY_BGK5, " +
	        "           SUM(site_040) AS STOCK_QTY_G " +
	        "    FROM dbo.CM_ITEM_SKU_ORIGINAL " +
	        "    GROUP BY LEFT(item_code, 10), SUBSTRING(item_code, 7, 1), " +
	        "             SUBSTRING(item_code, 9, 2), LEFT(item_code, 6), SUBSTRING(item_code, 8, 1) " +
	        "), " +
	        "DemandData AS ( " +
	        "    SELECT H.ORDER_NO, H.ORDER_DATE, D.REQ_QTY, H.STEP_ID, D.[STYLE], " +
	        "           D.CUP, D.[SIZE], D.COLOR, C.CUP_SAP, C.SIZE_SAP, C.PRICE, " +
	        "           D.PRODUCT_ID, D.SEQ_NO " +
	        "    FROM CMY_DEMAND_ORDER_H H " +
	        "    LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO " +
	        "    LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] " +
	        "        AND C.PRODUCT_ID = D.PRODUCT_ID " +
	        "    WHERE H.STEP_ID IN ('20', '22', '24') " +
	        "        AND H.STATUS_ID = 'A' " +
	        "    GROUP BY H.ORDER_NO, H.ORDER_DATE, D.REQ_QTY, H.STEP_ID, " +
	        "             D.[STYLE], D.CUP, D.[SIZE], D.COLOR, C.CUP_SAP, C.SIZE_SAP, C.PRICE, " +
	        "             D.PRODUCT_ID, D.SEQ_NO " +
	        ") " +
	        "SELECT DISTINCT D.SEQ_NO, D.CUP, D.SIZE, D.CUP_SAP, D.SIZE_SAP, D.REQ_QTY, D.PRICE, " +
	        "       S.STOCK_QTY_BGK5, S.STOCK_QTY_G, " +
	        "       CASE WHEN D.REQ_QTY > S.STOCK_QTY_BGK5 THEN D.REQ_QTY - S.STOCK_QTY_BGK5 ELSE 0 END AS overReqQty " +
	        "FROM DemandData D " +
	        "LEFT JOIN StockData S ON S.ITEM_STYLE = D.[STYLE] " +
	        "    AND S.ITEM_CUP = D.CUP " +
	        "    AND S.ITEM_SIZE = D.SIZE_SAP " +
	        "    AND S.ITEM_COLOR = D.COLOR " +
	        "WHERE D.ORDER_NO = ? " +
	        "    AND D.PRODUCT_ID = ? " +
	        "    AND D.COLOR = ?";

	    List<CartItem> itemList = new ArrayList<>();
	    try {
	        itemList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(CartItem.class), orderNo, productId, color);
	    } catch (DataAccessException e) {
	        System.out.println(e);
	    }
	    return itemList;
	}

	@Override
	public List<StockItem> findStockItemByProductNameAndCupAndSizeAndColor(String productName, String cup, Integer size,
			String color) {
		
		String baseSql = "WITH stockData AS (SELECT LEFT(item_code, 10) AS ITEM_CODE, LEFT(item_code, 6) AS ITEM_STYLE, "
				+ "SUBSTRING(item_code, 7, 1) AS ITEM_CUP, SUBSTRING(item_code, 8, 1) AS ITEM_SIZE, SUBSTRING(item_code, 9, 2) AS ITEM_COLOR, "
				+ "site_BGK5 AS STOCK_QTY_BGK5, site_040 AS STOCK_QTY_G , RIGHT(item_code,3) AS LOT "
				+ "FROM CM_ITEM_SKU_ORIGINAL "
				+ "WHERE site_040 != '0' "
				+ "GROUP BY LEFT(item_code, 10), SUBSTRING(item_code, 7, 1), SUBSTRING(item_code, 9, 2), LEFT(item_code, 6), "
				+ "SUBSTRING(item_code, 8, 1), RIGHT(item_code,3) ,site_BGK5 ,site_040) "
				+ "SELECT ITEM_STYLE, ITEM_CUP, ITEM_SIZE , ITEM_COLOR,STOCK_QTY_BGK5, STOCK_QTY_G, LOT "
				+ "FROM stockData "
				+ "WHERE ITEM_STYLE = ? AND ITEM_CUP = ? AND ITEM_SIZE = ? AND ITEM_COLOR = ? ";
		
		  List<StockItem> stockList = new ArrayList<>();
		    try {
		    	stockList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(StockItem.class), productName, cup, size, color);
		    } catch (DataAccessException e) {
		        System.out.println(e);
		    }
		    return stockList;
	}

	@Override
	public void updateStatusCheckQtyByOrderNo(String orderNo) {
        String sql = "UPDATE COSMY_ONLINE.dbo.CMY_DEMAND_ORDER_H SET STEP_ID = 22 WHERE ORDER_NO = ?";
        jdbcTemplate.update(sql, orderNo);
    }

}
