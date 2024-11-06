package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.PageGroup;
import com.business.cosmy.dto.PageResponse;
import com.business.cosmy.repositories.jdbc.PageRepositoryJdbc;

@Service
public class PageService {

	@Autowired
	private PageRepositoryJdbc pageRepositoryJdbc;
	
	public List<PageResponse> findPageByRoleName(String roleName){
		List<PageResponse> response = new ArrayList<>();
		List<PageResponse> pgDatas = pageRepositoryJdbc.findByRoleName(roleName);
		for(PageResponse pData : pgDatas) {
			PageResponse res = new PageResponse();
			res.setRoleName(pData.getRoleName());
			res.setMenuGroupName(pData.getMenuGroupName());
			List<PageGroup> pgGroups = pageRepositoryJdbc.findByRoleNameAndMenuGroupName(roleName, pData.getMenuGroupName());
			res.setPageGroup(pgGroups);
			response.add(res);
		}
		return response;
	}
}
