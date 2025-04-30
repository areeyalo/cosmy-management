package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.Collections;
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

import com.business.cosmy.dto.ApproveOrdersDTO;
import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.DiscountRateOrder;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.StepIdGroupDTO;
import com.business.cosmy.dto.StockItem;
import com.business.cosmy.dto.TrackStatusDTO;
import com.business.cosmy.repositories.jdbc.ApproveOrdersRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class ApproveOrdersRepositoryJdbcImpl implements ApproveOrdersRepositoryJdbc {
    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public ApproveOrdersRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }
    
    @Override
    public Page<ApproveOrdersDTO> findByCustomerId(Pageable pageable, String search, String startDate, String endDate, Integer filterId_group) {

        String queryStr ="SELECT H.ORDER_NO AS orderNo, " +
                        "H.ORDER_DATE AS orderDate, " + 
                        "C.CUST_NAME AS custName, " + 
                        "SUM(D.REQ_QTY * cz.PRICE) AS amount, " +
                        "H.STEP_ID AS stepId, SG.STEP_ID_GROUP AS stepId_group, mc.PARENT_COMPANY, " +
                        "H.SO, H.DO, H.BO " +
                        "FROM CMY_DEMAND_ORDER_H H " +  
                        "LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID " + 
                        "LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP " + 
                        "LEFT JOIN CM_MAS_CUSTOMERS C ON C.CUSTOMER_ID = H.CUSTOMER_ID " + 
                        "LEFT JOIN CM_MAS_COMPANY mc ON mc.COMPANY_ID = C.COMPANY_ID " + 
                        "INNER JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO " + 
                        "LEFT JOIN CM_MAS_PRODUCTS prod ON prod.PRODUCT_NAME = D.STYLE " + 
                        "LEFT JOIN CM_MAS_CUP_SIZES cz ON cz.PRODUCT_ID = prod.PRODUCT_ID AND cz.CUP = D.CUP AND cz.SIZE = D.SIZE " +
                        "WHERE (CONVERT(DATE, H.ORDER_DATE, 107) >= ? AND CONVERT(DATE, H.ORDER_DATE, 107) <= ? ) " ;
                        // "GROUP BY H.ORDER_NO, H.CREATED_DATE, H.STEP_ID, mc.PARENT_COMPANY, SG.STEP_ID_GROUP " +
                                            
                        // "ORDER BY H.STEP_ID ASC, H.CREATED_DATE DESC ";
        List<Object> params = new ArrayList<>();


        params.add(startDate);
        params.add(endDate);

        if (search != null && !search.trim().isEmpty()) {
            
            queryStr += "AND (H.ORDER_NO LIKE ? "
                    //+ "OR H.ORDER_DATE LIKE ? "
                    + "OR H.SO LIKE ? "
                    + "OR H.DO LIKE ? "
                    + "OR H.BO LIKE ? ) ";
                    //+ "OR SG.STEP_ID_GROUP LIKE ? ) ";
            String searchPattern = "%" + search + "%";
            params.add(searchPattern);
            //params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
            params.add(searchPattern);
            //params.add(searchPattern);
           
            System.out.println("Params search: " + params);
        }

		if (filterId_group != null) {
            if (!queryStr.contains("WHERE ")) {
                queryStr += "WHERE ";
            } else {
                queryStr += "AND ";
            }
            queryStr += "(SG.STEP_ID_GROUP LIKE ? )";
            String filterPattern = "%" + filterId_group + "%";
            params.add(filterPattern);
            
        }

        String sortClause = pageable.getSort().isSorted() ? pageable.getSort().stream()
                .map(order -> {
                    switch (order.getProperty()) {
 
                        case "orderDate":
                            return "H.ORDER_DATE " + order.getDirection().name();
                        case "stepId_group":
                            return "SG.STEP_ID_GROUP " + order.getDirection().name();
                       
                        default:
                            throw new IllegalArgumentException("Invalid sort field: " + order.getProperty());
                    }
                }).collect(Collectors.joining(", "))
                : "H.ORDER_DATE DESC, SG.STEP_ID_GROUP ASC ";
    
        queryStr += "GROUP BY H.ORDER_NO, H.ORDER_DATE, C.CUST_NAME, H.STEP_ID, mc.PARENT_COMPANY, SG.STEP_ID_GROUP, H.SO, H.DO, H.BO ";

        queryStr += " ORDER BY " + sortClause + " OFFSET ? ROWS FETCH NEXT ? ROWS ONLY";
    
        params.add(pageable.getPageNumber() * pageable.getPageSize());
        params.add(pageable.getPageSize());
        System.out.println("Params search + Page No. + Page size: " +params);
        //List<TrackStatusDTO> trackStatusList = new ArrayList<>();
        List<ApproveOrdersDTO> approveOrdersList = new ArrayList<>();
        try {
            approveOrdersList = jdbcTemplate.query(queryStr, new BeanPropertyRowMapper<>(ApproveOrdersDTO.class), params.toArray());
			System.out.println(queryStr);
        } catch (DataAccessException e) {
            System.out.println(e);
        }


        //Count and search
        // String sql = "SELECT COUNT(ORDER_NO) AS ORDER_COUNT FROM ( "
        //         + "SELECT DISTINCT H.ORDER_NO "
        //         + "FROM CMY_DEMAND_ORDER_H H "
        //         + "LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID "
        //         + "LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP "
        //         + "INNER JOIN CM_MAS_CUSTOMERS C ON C.CUSTOMER_ID = H.CUSTOMER_ID "
        //         + "LEFT JOIN CM_MAS_COMPANY mc ON mc.COMPANY_ID = C.COMPANY_ID "
        //         + "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO "
        //         + "INNER JOIN CM_MAS_PRODUCTS prod ON prod.PRODUCT_NAME = D.STYLE "
        //         + "INNER JOIN CM_MAS_CUP_SIZES cz ON cz.PRODUCT_ID = prod.PRODUCT_ID AND cz.CUP = D.CUP AND cz.SIZE = D.SIZE " ;

		String sql = "SELECT COUNT(ORDER_ID) AS ORDER_COUNT FROM ( "
                + "SELECT DISTINCT H.ORDER_ID "
                + "FROM CMY_DEMAND_ORDER_H H "
                + "LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID "
                + "LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP "
                + "LEFT JOIN CM_MAS_CUSTOMERS C ON C.CUSTOMER_ID = H.CUSTOMER_ID "
                + "LEFT JOIN CM_MAS_COMPANY mc ON mc.COMPANY_ID = C.COMPANY_ID ";

        List<Object> params2 = new ArrayList<>();

        if (!sql.contains("WHERE ")) {
            sql += "WHERE ";
        } else {
            sql += "AND ";
        }
        sql += " (CONVERT(DATE, H.ORDER_DATE, 107) >= ? AND CONVERT(DATE, H.ORDER_DATE, 107) <= ? ) " ;
        params2.add(startDate);
        params2.add(endDate);

        if (search != null && !search.trim().isEmpty()) {
            if (!sql.contains("WHERE ")) {
                sql += "WHERE ";
            } else {
                sql += "AND ";
            }
            sql += "(H.ORDER_NO LIKE ? "
            //+ "OR H.ORDER_DATE LIKE ? "
            + "OR H.SO LIKE ? "
            + "OR H.DO LIKE ? "
            + "OR H.BO LIKE ? ) ";
            //+ "OR SG.STEP_ID_GROUP LIKE ? ) ";
            String searchPattern = "%" + search + "%";
            params2.add(searchPattern);
            //params2.add(searchPattern);
            params2.add(searchPattern);
            params2.add(searchPattern);
            params2.add(searchPattern);
            //params2.add(searchPattern);
        }

		if (filterId_group != null) {
            if (!sql.contains("WHERE ")) {
                sql += "WHERE ";
            } else {
                sql += "AND ";
            }
            sql += "(SG.STEP_ID_GROUP LIKE ? )";
            String filterPattern = "%" + filterId_group + "%";
            params2.add(filterPattern);
            
        }

        sql += "GROUP BY H.ORDER_ID "
                + ") AS A ";
                    
                int total =  jdbcTemplate.queryForObject(sql, Integer.class, params2.toArray());
                System.out.println("total: " +total);

        return new PageImpl<>(approveOrdersList, pageable, total);
}

// @Override
// 	public List<Product> findProductByOrderNoAndBusName(String orderNo, List<String> busName) {

// 	    String inSql = String.join(",", Collections.nCopies(busName.size(), "?"));
	    
// 	    String baseSql = "SELECT DISTINCT PD.PRODUCT_ID, PD.PRODUCT_NAME AS PRODUCT_NAME, "
// 	            + "PY.PRODUCT_TYPE_ID, PY.PRODUCT_TYPE_NAME, MB.BUS_NAME "
// 	            + "FROM CMY_DEMAND_ORDER_D D "
// 	            + "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID = D.PRODUCT_ID "
// 	            + "LEFT JOIN CM_MAS_PRODUCT_TYPE PY ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID "
// 	            + "LEFT JOIN CM_MAS_BUSINESS MB ON MB.PRODCUT_TYPE_ID = PY.PRODUCT_TYPE_ID "
// 	            + "WHERE D.ORDER_NO = ? AND MB.BUS_NAME IN (" + inSql + ")";

// 	    List<Product> productList = new ArrayList<>();
// 	    try {
// 	        List<Object> params = new ArrayList<>();
// 	        params.add(orderNo);
// 	        params.addAll(busName); 

// 	        productList = jdbcTemplate.query(baseSql, ps -> {
// 	            for (int i = 0; i < params.size(); i++) {
// 	                ps.setObject(i + 1, params.get(i));
// 	            }
// 	        }, new BeanPropertyRowMapper<>(Product.class));

// 	    } catch (DataAccessException e) {
// 	        System.out.println(e);
// 	    }
// 	    return productList;
// 	}
	
	// @Override
	// public List<Product> findProductByOrderNo(String orderNo) {

	    
	//     String baseSql = "SELECT DISTINCT PD.PRODUCT_ID, PD.PRODUCT_NAME AS PRODUCT_NAME, "
	//             + "PY.PRODUCT_TYPE_ID, PY.PRODUCT_TYPE_NAME "
	//             + "FROM CMY_DEMAND_ORDER_D D "
	//             + "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_ID = D.PRODUCT_ID "
	//             + "LEFT JOIN CM_MAS_PRODUCT_TYPE PY ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID "
	//             + "WHERE D.ORDER_NO = ? ";

	//     List<Product> productList = new ArrayList<>();
	// 	try {
	// 		productList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Product.class),
	// 				orderNo);

	// 	} catch (DataAccessException e) {
	// 		System.out.println(e);
	// 	}
	// 	return productList;
	// }

    // @Override
	// public OrderProfile findOrderProfileByOrderNo(String orderNo) {
	// 	String baseSql = "SELECT H.ORDER_NO ,M.CUSTOMER_ID ,M.CUST_NAME , M.CUST_SURNAME , SA.SHIP_ADDRESS , SA.SHIP_DISTRICT , "
	// 			+ "SA.SHIP_PROVINCE , SA.SHIP_POSTCODE , SA.SHIP_PHONE , H.ORDER_DATE, H.STEP_ID AS stepId , SG.STEP_ID_GROUP AS stepId_group "
	// 			+ "FROM CMY_DEMAND_ORDER_H H " 
	// 			+ "LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID "  
    //             + "LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP "
	// 			+ "LEFT JOIN CM_MAS_CUSTOMERS M ON M.CUSTOMER_ID = H.CUSTOMER_ID "
	// 			+ "LEFT JOIN CM_ORDER_SHIPPING_ADDRESS SA ON SA.ORDER_NO = H.ORDER_NO " 
	// 			+ "WHERE H.ORDER_NO = ? ";

	// 	OrderProfile response = new OrderProfile();

	// 	try {
	// 		response = jdbcTemplate.queryForObject(baseSql, new BeanPropertyRowMapper<>(OrderProfile.class),
	// 				new Object[] { orderNo });

	// 		System.out.println("SQL Result: " + response);
	// 	} catch (DataAccessException e) {
	// 		System.out.println(e);
	// 	}

	// 	return response;
	// }

    // @Override
	// public List<DiscountRateOrder> findByOrderNo(String orderNo) {
	// 	String baseSql = "SELECT DISTINCT DISCOUNT_RATE " + "FROM CMY_DEMAND_ORDER_D_RATE  "
	// 			+ "WHERE ORDER_NO = ? AND CHECK_STOCK = '1' ";

	// 	List<DiscountRateOrder> rateList = new ArrayList<>();
	// 	try {
	// 		rateList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(DiscountRateOrder.class), orderNo);
	// 	} catch (DataAccessException e) {
	// 		System.out.println(e);
	// 	}
	// 	return rateList;
	// }

    // @Override
	// public List<Product> findProductByOrderNoAndCheckQty(String orderNo) {

	// 	String baseSql = "SELECT DISTINCT PD.PRODUCT_ID ,PD.PRODUCT_NAME AS PRODUCT_NAME, PY.PRODUCT_TYPE_ID, PY.PRODUCT_TYPE_NAME   "
	// 			+ "FROM CMY_DEMAND_ORDER_D_RATE R "
	// 			+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_NAME  = LEFT(R.ITEM_CODE, 6) "
	// 			+ "LEFT JOIN CM_MAS_PRODUCT_TYPE PY ON PY.PRODUCT_TYPE_ID = PD.PRODUCT_TYPE_ID  "
	// 			+ "WHERE R.ORDER_NO = ? AND CHECK_STOCK = '1' ";

	// 	List<Product> productList = new ArrayList<>();
	// 	try {
	// 		productList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(Product.class), orderNo);

	// 	} catch (DataAccessException e) {
	// 		System.out.println(e);
	// 	}
	// 	return productList;
	// }

    // @Override
	// public List<ProductDetail> findProductDetailByOrderNoAndDiscountRateAndProductId(String orderNo,
	// 		Integer discountRate, Integer productId) {
	// 	StringBuilder baseSql = new StringBuilder(
	// 			"SELECT DISTINCT SUBSTRING(R.ITEM_CODE, 9, 2) AS COLOR, COALESCE(IM.FILE_PATH, NULL) AS FILE_PATH "
	// 					+ "FROM CMY_DEMAND_ORDER_D_RATE R "
	// 					+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_NAME = LEFT(R.ITEM_CODE, 6) "
	// 					+ "LEFT JOIN CM_PRODUCT_IMAGES IM ON IM.PRODUCT_ID = PD.PRODUCT_ID "
	// 					+ "AND IM.COLOR_CODE = SUBSTRING(R.ITEM_CODE, 9, 2) " 
	// 					+ "AND IM.IMAGE_HEAD = '1' "
	// 					+ "AND IM.FLAG_DEL = '0' " 
	// 					+ "WHERE R.ORDER_NO = ? " 
	// 					+ "AND CHECK_STOCK = '1' "
	// 					+ "AND PD.PRODUCT_ID = ? ");

	// 	List<Object> params = new ArrayList<>();
	// 	params.add(orderNo);
	// 	params.add(productId);

	// 	if (discountRate != null) {
	// 		baseSql.append("AND R.DISCOUNT_RATE = ? ");
	// 		params.add(discountRate);
	// 	}

	// 	List<ProductDetail> productDetailList = new ArrayList<>();
	// 	try {
	// 		productDetailList = jdbcTemplate.query(baseSql.toString(), new BeanPropertyRowMapper<>(ProductDetail.class),
	// 				params.toArray());
	// 	} catch (DataAccessException e) {
	// 		System.out.println(e);
	// 	}
	// 	return productDetailList;
	// }

    // @Override
	// public List<CartItemDiscountRate> findCartItemByOrderNoAndDiscountRateAndProductIdAndColor(String orderNo,
	// 		Integer discountRate, Integer productId, String color) {
	// 	String baseSql = "WITH DEMAND_ITEM_DATA AS ( "
	// 			+ "SELECT DISTINCT R.ORDER_NO,VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP "
	// 			+ ",VPM.COLOR_SAP , COUNT(R.CHECK_QTY) AS QTY ,VPM.PRICE , R.DISCOUNT_RATE, "
	// 			+ "(VPM.PRICE * R.DISCOUNT_RATE / 100) AS DISCOUNT_PRICE , R.CHECK_STOCK "
	// 			+ "FROM CMY_DEMAND_ORDER_D_RATE R "
	// 			+ "LEFT JOIN VIEW_PRODUCT_MASTER VPM ON VPM.ITEM_CODE = R.ITEM_CODE "
	// 			+ "GROUP BY R.ORDER_NO,VPM.PRODUCT_ID , R.SEQ_NO ,VPM.CUP,VPM.CUP_SAP ,VPM.[SIZE], VPM.SIZE_SAP,VPM.PRICE , "
	// 			+ "R.DISCOUNT_RATE ,VPM.COLOR_SAP ,R.CHECK_STOCK ) "
	// 			+ "SELECT SEQ_NO ,CUP,CUP_SAP ,[SIZE], SIZE_SAP , QTY ,PRICE ,DISCOUNT_PRICE, DISCOUNT_RATE , (PRICE - DISCOUNT_PRICE) AS TOTAL_PRICE "
	// 			+ "FROM DEMAND_ITEM_DATA "
	// 			+ "WHERE ORDER_NO = ? AND DISCOUNT_RATE = ? AND CHECK_STOCK = '1' AND PRODUCT_ID = ? AND COLOR_SAP = ? ";

	// 	List<CartItemDiscountRate> cartList = new ArrayList<>();
	// 	try {
	// 		cartList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(CartItemDiscountRate.class), orderNo,
	// 				discountRate, productId, color);

	// 	} catch (DataAccessException e) {
	// 		System.out.println(e);
	// 	}
	// 	return cartList;
	// }

    // @Override
	// public List<StockItem> findStockItemByProductNameAndCupAndSizeAndColor(String productName, String cup, Integer size,
	// 		String color) {

	// 	String baseSql = "WITH stockData AS (SELECT LEFT(item_code, 10) AS ITEM_CODE, LEFT(item_code, 6) AS ITEM_STYLE, "
	// 			+ "SUBSTRING(item_code, 7, 1) AS ITEM_CUP, SUBSTRING(item_code, 8, 1) AS ITEM_SIZE, SUBSTRING(item_code, 9, 2) AS ITEM_COLOR, "
	// 			+ "site_BGK5 AS STOCK_QTY_BGK5, site_040 AS STOCK_QTY_G , RIGHT(item_code,3) AS LOT "
	// 			+ "FROM CM_ITEM_SKU_ORIGINAL " + "WHERE site_040 != '0' "
	// 			+ "GROUP BY LEFT(item_code, 10), SUBSTRING(item_code, 7, 1), SUBSTRING(item_code, 9, 2), LEFT(item_code, 6), "
	// 			+ "SUBSTRING(item_code, 8, 1), RIGHT(item_code,3) ,site_BGK5 ,site_040) "
	// 			+ "SELECT ITEM_STYLE, ITEM_CUP, ITEM_SIZE , ITEM_COLOR,STOCK_QTY_BGK5, STOCK_QTY_G, LOT "
	// 			+ "FROM stockData " + "WHERE ITEM_STYLE = ? AND ITEM_CUP = ? AND ITEM_SIZE = ? AND ITEM_COLOR = ? ";

	// 	List<StockItem> stockList = new ArrayList<>();
	// 	try {
	// 		stockList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(StockItem.class), productName, cup,
	// 				size, color);
	// 	} catch (DataAccessException e) {
	// 		System.out.println(e);
	// 	}
	// 	return stockList;
	// }

	public List<StepIdGroupDTO> getStepIdGroup() {
		String sql = "SELECT STEP_ID_GROUP, STEP_ID_GROUP_NAME, SHOW_STEP_ID_GROUP FROM CM_MAS_STEP_GROUP";
		
		return jdbcTemplate.query(sql, new BeanPropertyRowMapper<>(StepIdGroupDTO.class));
	}

}
