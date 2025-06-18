package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.OrderDTO;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.SaleDataDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.SalesItemDTO;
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
	public Page<OrderDTO> findSaleOrder(Integer stepId, Pageable pageable) {
		String baseSql = "SELECT H.ORDER_NO, SUM(SH.TOT_QTY) AS reqQty, SUM(SH.TOT_AMOUNT), H.ORDER_DATE, SH.REF_ID "
				+ "FROM CMY_DEMAND_ORDER_H H "
				+ "LEFT JOIN CM_SAP_SALES_ORDER_H SH ON SH.ORDER_NO = H.ORDER_NO "
				+ "WHERE H.STEP_ID = ? AND H.STATUS_ID = 'A' "
				+ "GROUP BY H.ORDER_NO, H.ORDER_DATE, SH.REF_ID "
				+ "ORDER BY H.ORDER_DATE ASC OFFSET ? ROWS FETCH NEXT ? ROWS ONLY ";

		List<Object> params = new ArrayList<>();
		params.add(stepId);
		params.add(pageable.getOffset());
		params.add(pageable.getPageSize());

		List<OrderDTO> orderList = new ArrayList<>();
		try {
			orderList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(OrderDTO.class), params.toArray());
		} catch (DataAccessException e) {
			System.out.println(e);
		}

		String countSql = "SELECT COUNT(DISTINCT H.ORDER_NO) " 
				+ "FROM CMY_DEMAND_ORDER_H H"
				+ "LEFT JOIN CM_SAP_SALES_ORDER_H SH ON SH.ORDER_NO = H.ORDER_NO "
				+ "WHERE H.STEP_ID = ? AND H.STATUS_ID = 'A' ";

		int total = jdbcTemplate.queryForObject(countSql, Integer.class, stepId);

		return new PageImpl<>(orderList, pageable, total);
	}
    
	@Override
	public List<SalesItemDTO> findSalesItemByOrderNoAndDiscountRateAndProductIdAndColor(String orderNo,
			Integer discountRate, Integer productId, String color) {
		String baseSql = "SELECT D.REF_ID ,D.ITEM_NUMBER,CS.CUP , CS.[SIZE], SUBSTRING(D.MATERIAL, 7, 1) AS CUP_SAP, SUBSTRING(D.MATERIAL, 8, 1) AS SIZE_SAP, "
				+ "D.REQ_QTY, D.SUB_TOTAL , D.NET_VALUE , D.TAX_AMOUNT  "
				+ "FROM CM_SAP_SALES_ORDER_H H "
				+ "LEFT JOIN CM_SAP_SALES_ORDER_D D ON D.ORDER_NO = H.ORDER_NO AND D.REF_ID = H.REF_ID  "
				+ "LEFT JOIN CMY_DEMAND_ORDER_D_RATE D_RATE ON D_RATE.ORDER_NO  = H.ORDER_NO "
				+ "LEFT JOIN CM_MAS_PRODUCTS PD ON PD.PRODUCT_NAME  = LEFT(D.MATERIAL, 6) "
				+ "LEFT JOIN CM_MAS_CUP_SIZES CS ON CS.PRODUCT_ID = PD.PRODUCT_ID AND CS.CUP_SAP = SUBSTRING(D.MATERIAL, 7, 1) AND CS.SIZE_SAP = SUBSTRING(D.MATERIAL, 8, 1) "
				+ "WHERE H.ORDER_NO = ? AND D_RATE.CHECK_STOCK = '1' AND H.DISCOUNT_RATE = ? AND PD.PRODUCT_ID = ? AND SUBSTRING(D.MATERIAL, 9, 2) = ? "
				+ "GROUP BY D.REF_ID ,D.ITEM_NUMBER, D.MATERIAL, D.REQ_QTY, D.SUB_TOTAL , D.NET_VALUE , D.TAX_AMOUNT ,CS.CUP , CS.[SIZE]";

		List<SalesItemDTO> items = new ArrayList<>();
		try {
			items = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(SalesItemDTO.class), orderNo,
					discountRate, productId, color);

		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return items;
	}

	@Override
	public void updateTotalRequired(String orderNo) {
		String sql = "DELETE FROM CM_TOTAL_REQUIRED_LIST " 
				   + "WHERE ORDER_NO = ? ";

		jdbcTemplate.update(sql, orderNo);
	}

}
