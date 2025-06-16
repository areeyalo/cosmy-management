package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Pageable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.TrackStatusDTO;
import com.business.cosmy.dto.TrackStatusResponse;
import com.business.cosmy.repositories.jdbc.TrackStatusRepositoryJdbc;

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
							return "CASE WHEN H.STEP_ID IN (22, 24, 30, 32, 35, 50) THEN H.STEP_ID ELSE SG.STEP_ID_GROUP END " + order.getDirection().name();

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
						"           ROW_NUMBER() OVER (PARTITION BY STEP_ID ORDER BY TIME_STAMP DESC) as rn " +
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
						dto.getOrderId()
					);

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

}