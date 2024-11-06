package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class PageResponse {

	private String roleName;
	private String menuGroupName;
	List<PageGroup> pageGroup;
}
