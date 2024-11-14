package com.business.cosmy.repositories.jdbc;

import java.util.List;

import com.business.cosmy.dto.PageGroup;
import com.business.cosmy.dto.PageResponse;

public interface PageRepositoryJdbc {

	List<PageResponse> findByRoleName(String roleName); 
	
	List<PageGroup> findByRoleNameAndMenuGroupName(String roleName, String menuGroupName);
}
