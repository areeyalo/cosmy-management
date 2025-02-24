package com.business.cosmy.dto;

import lombok.Data;

@Data
public class PageGroup {
	
	private Integer pageId;
	private String pageName;
	private String pagePath;
	private String cssIcon;
	private Integer lineNo;
	private String flagDel;
}
