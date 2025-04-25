package com.business.cosmy.services;

import org.springframework.beans.factory.annotation.Autowired;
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

import com.business.cosmy.dto.salesOrder.SalesOrderRequest.SalesOrderRequestDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.SalesOrderResponseDTO;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class SalesOrderService {

	@Autowired
	private FunctionService functionService;

	@Autowired
	private RestTemplate restTemplate;

	public SalesOrderResponseDTO testRunCreateSalesOrder(SalesOrderRequestDTO request) throws Exception {
		String url = "https://twcapitest.wacoal.co.th/apicenter/v2/api/cosmybapi/salescreate?testrun=X";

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
				return responseMapper.readValue(responseBody, SalesOrderResponseDTO.class);
			} else {
				throw new Exception("Error occurred while creating sales order: " + response.getBody());
			}
		} catch (HttpClientErrorException | HttpServerErrorException e) {

			throw new Exception("Error occurred while creating sales order: " + e.getResponseBodyAsString(), e);
		}
	}

	public SalesOrderResponseDTO actualRunCreateSalesOrder(SalesOrderRequestDTO request) throws Exception {
		String url = "https://twcapitest.wacoal.co.th/apicenter/v2/api/cosmybapi/salescreate?testrun=";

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
				return responseMapper.readValue(responseBody, SalesOrderResponseDTO.class);
			} else {
				throw new Exception("Error occurred while creating sales order: " + response.getBody());
			}
		} catch (HttpClientErrorException | HttpServerErrorException e) {

			throw new Exception("Error occurred while creating sales order: " + e.getResponseBodyAsString(), e);
		}
	}

}
