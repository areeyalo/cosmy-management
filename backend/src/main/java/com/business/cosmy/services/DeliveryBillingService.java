package com.business.cosmy.services;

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

import com.business.cosmy.dto.delibill.DeliBillResponseDTO;
import com.business.cosmy.dto.delibill.DeliBillRequestDTO;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.jdbc.SapSalesOrderRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class DeliveryBillingService {

	@Autowired
	private FunctionService functionService;

	@Autowired
	private SapSalesOrderRepositoryJdbc sapSalesOrderRepositoryJdbc;

	@Autowired
	DatabaseLogger databaseLogger;

	@Autowired
	private RestTemplate restTemplate;

	@Value("${apicenter.create.delibillcreate}")
	private String API_CREATE_DELIBILL;

	public List<DeliBillResponseDTO> createDeliveryBilling(List<DeliBillRequestDTO> request) throws Exception {
		String url = API_CREATE_DELIBILL;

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
				List<DeliBillResponseDTO> myObjects = responseMapper.readValue(responseBody, new TypeReference<List<DeliBillResponseDTO>>(){});
				return myObjects;
			} else {
				throw new Exception("Error occurred while creating deli-bill : " + response.getBody());
			}
		} catch (HttpClientErrorException | HttpServerErrorException e) {

			throw new Exception("Error occurred while creating deli-bill : " + e.getResponseBodyAsString(), e);
		}
	}

	public int updateDeliveryBilling(String PO, String SO, String DO, String BO) throws CustomException {
		try {
			return sapSalesOrderRepositoryJdbc.updateDeliveryBilling(PO, SO, DO, BO);

		} catch (Exception e) {
			throw new CustomException("Error Update deli-bill >> " + e.getMessage());
		}
	}

}
