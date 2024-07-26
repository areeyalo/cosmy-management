package com.business.cosmy.services;

import java.nio.charset.StandardCharsets;

import javax.sound.sampled.AudioFormat.Encoding;

import org.apache.el.stream.Stream;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.business.cosmy.exception.CustomException;

@Service
public class EmployeeService {

    @Autowired
    RestTemplate restTemplate;

    private static final String webUrl = "http://twcapi.wacoalsampan.com/api/emp/search/empid/v1";
    private static final String api_token = "wg4lMn8XMCMHwUCKEOBm2kzHd5XI98uCJSwosedGr9sQ0r3Bsh4jdl9yaxss";

    public JSONArray getEmployeeInfo(String empId) throws CustomException {

        try {

            String postData = "empid=" + empId + "&api_token=" + api_token;
            String allWebUrl = webUrl + "?" + postData;
            byte[] data = postData.getBytes(StandardCharsets.UTF_8);

            HttpHeaders headers = new HttpHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);
            ResponseEntity<String> response = restTemplate.exchange(allWebUrl, HttpMethod.POST, entity, String.class);
            String body = response.getBody();
            JSONArray jsonArray = new JSONArray(body);

            return jsonArray;
        } catch (Exception e) {
            throw new CustomException("Error Get Employee Data");
        }

    }
}
