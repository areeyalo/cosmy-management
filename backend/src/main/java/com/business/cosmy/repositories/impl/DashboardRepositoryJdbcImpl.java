package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.DashboardDTO;
import com.business.cosmy.dto.TotalOrderDTO;
import com.business.cosmy.repositories.jdbc.DashboardRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class DashboardRepositoryJdbcImpl implements DashboardRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public DashboardRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<DashboardDTO> findAll(Date orderDate, Date orderEndDate) {
        String sSql = "SELECT H.STEP_ID, COUNT(DISTINCT H.ORDER_NO) AS totalOrder, "
                + "SUM(D.REQ_QTY * C.PRICE) AS totalPrice, SUM(D.REQ_QTY) AS TotalReqQty "
                + "FROM COSMY_ONLINE.dbo.CMY_DEMAND_ORDER_H H "
                + "LEFT JOIN COSMY_ONLINE.dbo.CMY_DEMAND_ORDER_D D ON H.ORDER_NO = D.ORDER_NO "
                + "LEFT JOIN COSMY_ONLINE.dbo.CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] "
                + "WHERE H.STEP_ID IN(20,50,99) "
                + (orderDate != null && orderEndDate != null ? "AND H.ORDER_DATE BETWEEN ? AND ? " : "")
                + "GROUP BY H.STEP_ID ORDER BY H.STEP_ID";

        List<DashboardDTO> listTotalOrder = new ArrayList<>();
        try {        
            if (orderDate != null && orderEndDate != null) {
            	listTotalOrder = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(DashboardDTO.class), orderDate, orderEndDate);
            } else {
            	listTotalOrder = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(DashboardDTO.class));
            }
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return listTotalOrder;
    }

	@Override
	public List<DashboardDTO> findAllTopProduct(Date orderDate, Date orderEndDate) {
		String sSql = "SELECT TOP 10 ROW_NUMBER() OVER (ORDER BY SUM(D.REQ_QTY) DESC) AS No, "
                + "D.[STYLE], IM.FILE_NAME, IM.FILE_PATH, IM.COLOR_CODE, SUM(D.REQ_QTY) AS totalReqQty "
                + "FROM CMY_DEMAND_ORDER_D D "
                + "LEFT JOIN CM_PRODUCT_IMAGES IM ON IM.PRODUCT_ID = D.PRODUCT_ID AND IM.COLOR_CODE = D.COLOR  "
                + "LEFT JOIN CMY_DEMAND_ORDER_H H ON H.ORDER_NO = D.ORDER_NO "
                + "WHERE IM.IMAGE_HEAD = '1'AND H.STEP_ID IN(20,50) "
                + (orderDate != null && orderEndDate != null ? "AND H.ORDER_DATE BETWEEN ? AND ? " : "")
                + "GROUP BY D.[STYLE], IM.FILE_NAME, IM.FILE_PATH, IM.COLOR_CODE "
                + "ORDER BY totalReqQty DESC";

        List<DashboardDTO> listTopProduct = new ArrayList<>();
        try {        
            if (orderDate != null && orderEndDate != null) {
            	listTopProduct = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(DashboardDTO.class), orderDate, orderEndDate);
            } else {
            	listTopProduct = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(DashboardDTO.class));
            }
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return listTopProduct;
	}

	@Override
	public List<DashboardDTO> findAllTopStyle(Date orderDate, Date orderEndDate) {
		String sSql = "SELECT TOP 10 ROW_NUMBER() OVER (ORDER BY SUM(D.REQ_QTY) DESC) AS No, "
                + "D.[STYLE] ,SUM(D.REQ_QTY) AS totalReqQty, SUM(D.REQ_QTY * C.PRICE) AS TotalPrice "
                + "FROM CMY_DEMAND_ORDER_D D "
                + "LEFT JOIN CMY_DEMAND_ORDER_H H ON H.ORDER_NO = D.ORDER_NO "
                + "LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] "
                + "WHERE H.STEP_ID IN(20,50) "
                + (orderDate != null && orderEndDate != null ? "AND H.ORDER_DATE BETWEEN ? AND ? " : "")
                + "GROUP BY D.[STYLE] "
                + "ORDER BY totalReqQty DESC";

        List<DashboardDTO> listTopStyle = new ArrayList<>();
        try {        
            if (orderDate != null && orderEndDate != null) {
            	listTopStyle = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(DashboardDTO.class), orderDate, orderEndDate);
            } else {
            	listTopStyle = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(DashboardDTO.class));
            }
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return listTopStyle;
	}

	@Override
	public List<DashboardDTO> findAllTopSku(Date orderDate, Date orderEndDate) {
		String sSql = "SELECT TOP 10 ROW_NUMBER() OVER (ORDER BY SUM(D.REQ_QTY) DESC) AS No, "
                + "D.[STYLE] ,D.CUP ,C.SIZE_SAP, COLOR , CL.HEX_COLOR_CODE ,SUM(D.REQ_QTY) AS totalReqQty, SUM(D.REQ_QTY * C.PRICE) AS TotalPrice "
                + "FROM CMY_DEMAND_ORDER_D D "
                + "LEFT JOIN CMY_DEMAND_ORDER_H H ON H.ORDER_NO = D.ORDER_NO  "
                + "LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] "
                + "LEFT JOIN CM_MAS_COLORS CL ON CL.PRODUCT_ID = D.PRODUCT_ID AND CL.COLOR_CODE = D.COLOR "
                + "WHERE H.STEP_ID IN(20,50) "
                + (orderDate != null && orderEndDate != null ? "AND H.ORDER_DATE BETWEEN ? AND ? " : "")
                + "GROUP BY D.[STYLE],D.CUP ,C.SIZE_SAP , D.[SIZE], COLOR, CL.HEX_COLOR_CODE "
                + "ORDER BY totalReqQty DESC";

        List<DashboardDTO> listTopSku = new ArrayList<>();
        try {        
            if (orderDate != null && orderEndDate != null) {
            	listTopSku = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(DashboardDTO.class), orderDate, orderEndDate);
            } else {
            	listTopSku = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(DashboardDTO.class));
            }
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return listTopSku;
	}

	@Override
	public List<DashboardDTO> findAllTotalProductType(Date orderDate, Date orderEndDate) {
		String sSql = "SELECT PY.PRODUCT_TYPE_NAME, "
                + "COALESCE(SUM(CASE WHEN H.STEP_ID IN (20,50) THEN D.REQ_QTY ELSE 0 END), 0) AS totalReqQty, "
                + "COALESCE(SUM(CASE WHEN H.STEP_ID IN (20,50) THEN D.REQ_QTY * C.PRICE ELSE 0 END), 0) AS TotalPrice "
                + "FROM CM_MAS_PRODUCT_TYPE PY  "
                + "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.PRODUCT_ID = PY.PRODUCT_TYPE_ID "
                + "LEFT JOIN CMY_DEMAND_ORDER_H H ON H.ORDER_NO = D.ORDER_NO "
                + "LEFT JOIN CM_MAS_CUP_SIZES C ON D.CUP = C.CUP AND D.[SIZE] = C.[SIZE] "
                + (orderDate != null && orderEndDate != null ? "AND H.ORDER_DATE BETWEEN ? AND ? " : "")
                + "GROUP BY PY.PRODUCT_TYPE_NAME ";

        List<DashboardDTO> listTotalProductType = new ArrayList<>();
        try {        
            if (orderDate != null && orderEndDate != null) {
            	listTotalProductType = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(DashboardDTO.class), orderDate, orderEndDate);
            } else {
            	listTotalProductType = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(DashboardDTO.class));
            }
        } catch (DataAccessException e) {
            System.out.println(e);
        }
        return listTotalProductType;
	}

}
