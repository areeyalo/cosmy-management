package com.business.cosmy.services;

import java.text.SimpleDateFormat;
import java.util.Date;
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

import com.business.cosmy.dto.salesOrder.SalesOrderRequest.SalesOrderRequestDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.SalesOrderResponseDTO;
import com.business.cosmy.entity.SapSalesOrderD;
import com.business.cosmy.entity.SapSalesOrderH;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.SapSalesOrderDRepository;
import com.business.cosmy.repositories.SapSalesOrderHRepository;
import com.business.cosmy.repositories.jdbc.SapSalesOrderRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class SalesOrderService {

	@Autowired
	private FunctionService functionService;

	@Autowired
	private SapSalesOrderHRepository sapSalesOrderHRepository;

	@Autowired
	private SapSalesOrderDRepository sapSalesOrderDRepository;

	@Autowired
	private SapSalesOrderRepositoryJdbc sapSalesOrderRepositoryJdbc;

	@Autowired
	DatabaseLogger databaseLogger;

	@Autowired
	private RestTemplate restTemplate;

	@Value("${apicenter.create.salesorder.testrun}")
	private String API_CREATE_SALESORDER_TESTRUN;

	@Value("${apicenter.create.salesorder}")
	private String API_CREATE_SALESORDER;

	public SalesOrderResponseDTO testRunCreateSalesOrder(SalesOrderRequestDTO request) throws Exception {
		String url = API_CREATE_SALESORDER_TESTRUN;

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
		String url = API_CREATE_SALESORDER;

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

	public SapSalesOrderH insertSalesHead(SapSalesOrderH saleh, String empId) throws CustomException {
		try {
			SimpleDateFormat d_now = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss.SSS");
			Date now_date = d_now.parse(d_now.format(new Date()));
			saleh.setSalesOrderDate(now_date);
			saleh.setCreateDate(now_date);
			SapSalesOrderH sale_add = new SapSalesOrderH();
			sale_add = sapSalesOrderHRepository.save(saleh);
			databaseLogger.log("insertSalesHead", "/salesorder/insertSalesHead", saleh, 200, sale_add, empId);
			return sale_add;

		} catch (Exception e) {
			databaseLogger.log("insertSalesHead", "/salesorder/insertSalesHead", saleh, 500, e.getMessage(), empId);
			throw new CustomException("Error Save Sales Head >> " + e.getMessage());
		}
	}

	public SapSalesOrderD insertSalesDetail(SapSalesOrderD saled, String empId) throws CustomException {
		try {
			SapSalesOrderD sale_add = new SapSalesOrderD();
			sale_add = sapSalesOrderDRepository.save(saled);
			databaseLogger.log("insertSalesDetail", "/salesorder/insertSalesDetail", saled, 200, sale_add, empId);
			return sale_add;

		} catch (Exception e) {
			databaseLogger.log("insertSalesDetail", "/salesorder/insertSalesDetail", saled, 500, e.getMessage(), empId);
			throw new CustomException("Error Save Sales Detail >> " + e.getMessage());
		}
	}

	public SapSalesOrderH findSalesDataByRefIdAndDiscountRate(String RefId, Integer discountRate) {
		return sapSalesOrderRepositoryJdbc.findSalesDataByRefIdAndDiscountRate(RefId, discountRate);
	}
	
    public List<SapSalesOrderH> findOrderDataForGetDocFlow(String orderNo) {
        return sapSalesOrderRepositoryJdbc.findOrderDataForGetDocFlow(orderNo);
     }

    public int checkSalesDataExist(String orderNo, String refId, String salesNo) {
        return sapSalesOrderRepositoryJdbc.checkSalesDataExist(orderNo, refId, salesNo);
    }

}
