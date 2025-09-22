package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

import com.business.cosmy.dto.delibill.DocFlowResponseDTO;
import com.business.cosmy.dto.salesOrder.SalesDocFlowRequestDTO;
import com.business.cosmy.dto.salesOrder.SalesDocFlowResponseDTO;
import com.business.cosmy.dto.delibill.DeliBillRequestDTO;
import com.business.cosmy.utils.DatabaseLogger;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class SapDocFlowService {

	@Autowired
	private FunctionService functionService;

	@Autowired
	DatabaseLogger databaseLogger;

	@Autowired
	private RestTemplate restTemplate;

	@Value("${apicenter.get.docflow}")
	private String API_GET_DOFLOW;

	@Value("${apicenter.get.salesdocflow}")
	private String API_GET_SALESDOFLOW;

	public List<DocFlowResponseDTO> getSapDocFlow(List<DeliBillRequestDTO> request) throws Exception {
		String url = API_GET_DOFLOW;

		String token = functionService.getActiveToken();

		ObjectMapper objectMapper = new ObjectMapper();

		String JSONString = objectMapper.writeValueAsString(request);

		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);
		headers.set("Authorization", "Bearer " + token);

		HttpEntity<String> entity = new HttpEntity<>(JSONString, headers);

		try {

			ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

			if (response.getStatusCode() == HttpStatus.OK) {
				String responseBody = response.getBody();
				ObjectMapper responseMapper = new ObjectMapper();
				List<DocFlowResponseDTO> myObjects = responseMapper.readValue(responseBody,
						new TypeReference<List<DocFlowResponseDTO>>() {
						});
				return myObjects;
			} else {
				throw new Exception("Error occurred while get docflow : " + response.getBody());
			}
		} catch (HttpClientErrorException | HttpServerErrorException e) {

			throw new Exception("Error occurred while get docflow : " + e.getResponseBodyAsString(), e);
		}
	}

	public List<SalesDocFlowResponseDTO> getSalesDocFlow(List<SalesDocFlowRequestDTO> request) throws Exception {
		String url = API_GET_SALESDOFLOW;

		String token = functionService.getActiveToken();

		ObjectMapper objectMapper = new ObjectMapper();

		String JSONString = objectMapper.writeValueAsString(request);

		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);
		headers.set("Authorization", "Bearer " + token);

		HttpEntity<String> entity = new HttpEntity<>(JSONString, headers);

		try {

			ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

			if (response.getStatusCode() == HttpStatus.OK) {
				SalesDocFlowResponseDTO sales_doc = new SalesDocFlowResponseDTO();
				String responseBody = response.getBody();
				ObjectMapper responseMapper = new ObjectMapper();
				sales_doc = responseMapper.readValue(responseBody, SalesDocFlowResponseDTO.class);
				List<SalesDocFlowResponseDTO> list_sales = new ArrayList<SalesDocFlowResponseDTO>();
				list_sales.add(sales_doc);
				return list_sales;
			} else {
				throw new Exception("Error occurred while get sales docflow : " + response.getBody());
			}
		} catch (HttpClientErrorException | HttpServerErrorException e) {

			throw new Exception("Error occurred while get sales docflow : " + e.getResponseBodyAsString(), e);
		}
	}
}
