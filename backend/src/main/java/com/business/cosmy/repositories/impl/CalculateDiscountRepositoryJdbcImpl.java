package com.business.cosmy.repositories.impl;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.ContractResponse;
import com.business.cosmy.dto.CustomerDTO;
import com.business.cosmy.dto.ProductTypeResponse;
import com.business.cosmy.repositories.jdbc.CalculateDiscountRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class CalculateDiscountRepositoryJdbcImpl implements CalculateDiscountRepositoryJdbc {

	@Autowired
	private final JdbcTemplate jdbcTemplate;

	@Autowired
	public CalculateDiscountRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
		this.jdbcTemplate = jdbcTemplate;
	}

	@Override
	public int insertDRateToTemp(String orderNo, String userId) {

		String checkQuery = "SELECT COUNT(*) FROM TEMP_CMY_DEMAND_ORDER_D_RATE WHERE ORDER_NO = ? ";
		int count = jdbcTemplate.queryForObject(checkQuery, Integer.class, orderNo);

		if (count > 0) {
			System.out.println("OrderNo " + orderNo + " already exists in TEMP_CMY_DEMAND_ORDER_D_RATE.");
			return 0;
		}

		String selectQuery = "SELECT ROW_ID, ORDER_NO, SEQ_NO, ITEM_CODE, CHECK_QTY, CHECK_STOCK, DISCOUNT_RATE, DISCOUNT_ON, DISCOUNT_BY, "
				+ "GETDATE() AS CREATED_ON, ? AS CREATED_BY, REF_ID FROM CMY_DEMAND_ORDER_D_RATE WHERE ORDER_NO = ?";

		List<Map<String, Object>> rows = jdbcTemplate.queryForList(selectQuery, userId, orderNo);

		if (rows.isEmpty()) {
			return 0;
		}

		String insertQuery = "INSERT INTO TEMP_CMY_DEMAND_ORDER_D_RATE (ROW_ID, ORDER_NO, SEQ_NO, ITEM_CODE, CHECK_QTY, CHECK_STOCK, DISCOUNT_RATE, "
				+ "DISCOUNT_ON, DISCOUNT_BY, CREATED_ON, CREATED_BY, REF_ID ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

		jdbcTemplate.batchUpdate(insertQuery, rows, rows.size(), (ps, row) -> {
			ps.setObject(1, row.get("ROW_ID"));
			ps.setObject(2, row.get("ORDER_NO"));
			ps.setObject(3, row.get("SEQ_NO"));
			ps.setObject(4, row.get("ITEM_CODE"));
			ps.setObject(5, row.get("CHECK_QTY"));
			ps.setObject(6, row.get("CHECK_STOCK"));
			ps.setObject(7, row.get("DISCOUNT_RATE"));
			ps.setObject(8, row.get("DISCOUNT_ON"));
			ps.setObject(9, row.get("DISCOUNT_BY"));
			ps.setObject(10, row.get("CREATED_ON"));
			ps.setObject(11, row.get("CREATED_BY"));
			ps.setObject(12, row.get("REF_ID"));
		});

		return rows.size();
	}

	@Override
	public int insertTotalDiscountToTemp(Integer contractId, String userId) {

		String checkQuery = "SELECT COUNT(*) FROM TEMP_CM_TOTAL_DISCOUNTED WHERE CONTRACT_ID = ? AND CREATED_BY = ?";
		int count = jdbcTemplate.queryForObject(checkQuery, Integer.class, contractId, userId);

		if (count > 0) {
			System.out.println("Contract ID " + contractId + " already exists in TEMP_CM_TOTAL_DISCOUNTED.");
			return 0;
		}

	    String selectQuery = "SELECT TD_ID, DISC_ID, LOT_NO, ORDER_NO, TOTAL_QTY, DISC_PER_RATE, GETDATE() AS CREATED_ON, "
	            + "? AS CREATED_BY, CONTRACT_ID, REF_ID FROM CM_TOTAL_DISCOUNTED WHERE CONTRACT_ID = ?";

	    List<Map<String, Object>> rows = jdbcTemplate.queryForList(selectQuery, userId, contractId);

	    if (rows.isEmpty()) {
	        return 0; 
	    }

	    String insertQuery = "INSERT INTO TEMP_CM_TOTAL_DISCOUNTED (TD_ID, DISC_ID, LOT_NO, ORDER_NO, "
	            + "TOTAL_QTY, DISC_PER_RATE, CREATED_ON, CREATED_BY, CONTRACT_ID, REF_ID) "
	            + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

	    jdbcTemplate.batchUpdate(insertQuery, rows, rows.size(), (ps, row) -> {
	        ps.setObject(1, row.get("TD_ID"));
	        ps.setObject(2, row.get("DISC_ID"));
	        ps.setObject(3, row.get("LOT_NO"));
	        ps.setObject(4, row.get("ORDER_NO"));
	        ps.setObject(5, row.get("TOTAL_QTY"));
	        ps.setObject(6, row.get("DISC_PER_RATE"));
	        ps.setObject(7, row.get("CREATED_ON"));
	        ps.setObject(8, row.get("CREATED_BY"));
	        ps.setObject(9, row.get("CONTRACT_ID"));
	        ps.setObject(10, row.get("REF_ID"));
	    });

	    return rows.size();
	}

	@Override
	public void deleteTempDRate(String orderNo) {
		String sql = "DELETE FROM TEMP_CMY_DEMAND_ORDER_D_RATE " 
				   + "WHERE ORDER_NO = ? ";

		jdbcTemplate.update(sql, orderNo);
	}

	@Override
	public void deleteTempTotalDiscount(Integer contractId) {
		String sql = "DELETE FROM TEMP_CM_TOTAL_DISCOUNTED " 
				   + "WHERE CONTRACT_ID = ? ";

		jdbcTemplate.update(sql, contractId);
	}

	@Override
	public int testRunCalDiscountRate(Integer contractId, String orderNo, String userId) {
		String sql = "EXEC sp_process_cal_discount_rate @contractId = ?, @orderNo = ?, @createdBy = ?";

		try {
			return jdbcTemplate.queryForObject(sql, Integer.class, contractId, orderNo, userId);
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
				+ "CMY_DEMAND_ORDER_D_RATE.DISCOUNT_BY = TEMP.DISCOUNT_BY,"
				+ "CMY_DEMAND_ORDER_D_RATE.REF_ID = TEMP.REF_ID  "
				+ "FROM CMY_DEMAND_ORDER_D_RATE "
				+ "INNER JOIN TEMP_CMY_DEMAND_ORDER_D_RATE TEMP ON CMY_DEMAND_ORDER_D_RATE.ROW_ID = TEMP.ROW_ID "
				+ "WHERE CMY_DEMAND_ORDER_D_RATE.ORDER_NO = ?";

		try {
			return jdbcTemplate.update(sql, orderNo);
		} catch (Exception e) {
			System.out.println("Error updating order discount rate: " + e.getMessage());
			return 0;
		}
	}

	@Override
	public int updateCalTotalOrder() {
		String sql = "INSERT INTO CM_TOTAL_DISCOUNTED ("
				+ "DISC_ID, LOT_NO, ORDER_NO,TOTAL_QTY,DISC_PER_RATE,CREATED_ON,CREATED_BY,CONTRACT_ID,REF_ID ) "
				+ "SELECT DISC_ID,LOT_NO,ORDER_NO,TOTAL_QTY,DISC_PER_RATE,CREATED_ON,CREATED_BY,CONTRACT_ID,REF_ID "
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

	@Override
	public boolean checkTotalItemAndItemDiscount(Integer contractId) {
	
        String maxItemQuery = "SELECT MAX(DISC_MAX_ITEM_QTY) FROM CM_MAS_DISCOUNTRATES WHERE CONTRACT_ID = ? AND ACTIVE = '1'";
        Integer maxItem = jdbcTemplate.queryForObject(maxItemQuery, Integer.class, contractId);
        
       
        String totalQtyQuery = "SELECT SUM(TOTAL_QTY) FROM CM_TOTAL_DISCOUNTED WHERE CONTRACT_ID = ?";
        Integer totalQty = jdbcTemplate.queryForObject(totalQtyQuery, Integer.class, contractId);
        
        int max = maxItem != null ? maxItem : 0;
        int total = totalQty != null ? totalQty : 0;

        return max == total;
	}

	@Override
	public int testRunCalDiscountRateNotype(Integer contractId, String orderNo, String userId) {
		String sql = "EXEC sp_process_cal_discount_rate_no_type @contractId = ?, @orderNo = ?, @createdBy = ?";

		try {
			return jdbcTemplate.queryForObject(sql, Integer.class, contractId, orderNo, userId);
		} catch (DataAccessException e) {
			System.out.println(e);
			return 0;
		}
	}

	@Override
	public ProductTypeResponse checkTypeProduct(String orderNo) {
		 String sSql = "SELECT COUNT(CASE WHEN pType.ISCal_DSICOUNT_RATE = 'Y' THEN 1 END) AS typeCal, "
	                + "COUNT(CASE WHEN pType.ISCal_DSICOUNT_RATE = 'N' THEN 1 END) AS typeNoCal "
	                + "FROM CMY_DEMAND_ORDER_D_RATE orderRate "
	                + "LEFT JOIN CM_MAS_PRODUCTS p ON p.PRODUCT_NAME = LEFT(orderRate.ITEM_CODE, 6) "
	                + "LEFT JOIN CM_MAS_PRODUCT_TYPE pType ON pType.PRODUCT_TYPE_ID = p.PRODUCT_TYPE_ID "
	                + "WHERE orderRate.ORDER_NO = ?  AND orderRate.CHECK_STOCK = '1' ";

		 ProductTypeResponse result = new ProductTypeResponse();

	        try {
	        	result = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(ProductTypeResponse.class),
	                    new Object[] {
	                    		orderNo
	                    });
	        } catch (DataAccessException e) {
	            System.out.println(e);
	        }
	        return result;
	    }

	@Override
	public ContractResponse findTotalDiscount(Integer contractId) {
		 String sSql = "SELECT SUM(TOTAL_QTY) AS TOTAL_QTY, "
	                + "( SELECT TOP 1 DISC_PER_RATE "
	                + "FROM CM_TOTAL_DISCOUNTED "
	                + "WHERE CONTRACT_ID = ? "
	                + "ORDER BY CREATED_ON DESC) AS TOTAL_PER_RATE "
	                + "FROM CM_TOTAL_DISCOUNTED "
	                + "WHERE CONTRACT_ID = ? ";

		 ContractResponse result = new ContractResponse();

	        try {
	        	result = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(ContractResponse.class),
	                    new Object[] {
	                    		contractId, contractId
	                    });
	        } catch (DataAccessException e) {
	            System.out.println(e);
	        }
	        return result;
	}

}
