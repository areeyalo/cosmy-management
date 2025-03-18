package com.business.cosmy.repositories.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.dto.PageGroup;
import com.business.cosmy.dto.PageResponse;
import com.business.cosmy.repositories.jdbc.PageRepositoryJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class PageRepositoryJdbcImpl implements PageRepositoryJdbc {

	@Autowired
	private final JdbcTemplate jdbcTemplate;

	@Autowired
	public PageRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
		this.jdbcTemplate = jdbcTemplate;
	}

	@Override
	public List<PageResponse> findByRoleName(String roleName) {
		String sSql = "SELECT DISTINCT ROLE_NAME, MENU_GROUP_NAME, MIN(LINE_NO) AS LINE_NO " 
					+ "FROM CM_MAS_PAGES WHERE FLAG_DEL = '0' AND ROLE_NAME = ? "
					+ "GROUP BY ROLE_NAME, MENU_GROUP_NAME ORDER BY LINE_NO ASC ";

		List<PageResponse> listPages = new ArrayList<>();
		try {
			listPages = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(PageResponse.class),
					roleName );
		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return listPages;
	}

	@Override
	public List<PageGroup> findByRoleNameAndMenuGroupName(String roleName, String menuGroupName) {
		String sSql = "SELECT PAGE_ID , PAGE_NAME , PAGE_PATH , LINE_NO, CSS_ICON " 
					+ "FROM CM_MAS_PAGES "
					+ "WHERE ROLE_NAME = ? AND MENU_GROUP_NAME = ? AND FLAG_DEL = '0'";

		List<PageGroup> listPageGroups = new ArrayList<>();
		try {
			listPageGroups = jdbcTemplate.query(sSql, new BeanPropertyRowMapper<>(PageGroup.class), 
					roleName, menuGroupName );
		} catch (DataAccessException e) {
			System.out.println(e);
		}
		return listPageGroups;
	}
}
