package com.business.cosmy.dto.delibill;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.NON_NULL)

public class DocFlowResponseDTO {

	@JsonProperty("WORDNO")
	private String WORDNO;

	@JsonProperty("WORDDATE")
	private String WORDDATE;

	@JsonProperty("SONUM")
	private String SONUM;

	@JsonProperty("SOITEM")
	private int SOITEM;

	@JsonProperty("SODAT")
	private String SODAT;

	@JsonProperty("SOTIME")
	private String SOTIME;

	@JsonProperty("SONAME")
	private String SONAME;

	@JsonProperty("DLNUM")
	private String DLNUM;

	@JsonProperty("DLITEM")
	private int DLITEM;

	@JsonProperty("DLDAT")
	private String DLDAT;

	@JsonProperty("DLTIME")
	private String DLTIME;

	@JsonProperty("DLNAME")
	private String DLNAME;

	@JsonProperty("BLNUM")
	private String BLNUM;

	@JsonProperty("BLITEM")
	private int BLITEM;

	@JsonProperty("BLDAT")
	private String BLDAT;

	@JsonProperty("BLTIME")
	private String BLTIME;

	@JsonProperty("BLNAME")
	private String BLNAME;

	@JsonProperty("BLAMT_EXCTAX")
	private Double BLAMT_EXCTAX;

	@JsonProperty("BLSHP_EXCTAX")
	private Double BLSHP_EXCTAX;

	@JsonProperty("BLTOT_EXCTAX")
	private Double BLTOT_EXCTAX;

	@JsonProperty("BLTAX")
	private Double BLTAX;

	@JsonProperty("BLTOTAMT")
	private Double BLTOTAMT;

	@JsonProperty("SOQTY")
	private int SOQTY;

	@JsonProperty("DLQTY")
	private int DLQTY;

	@JsonProperty("BLQTY")
	private int BLQTY;
}
