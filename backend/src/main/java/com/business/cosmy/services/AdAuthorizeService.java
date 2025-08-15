package com.business.cosmy.services;

import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.CharBuffer;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.business.cosmy.config.AppConfig;
import com.business.cosmy.exception.CustomException;

@Service
public class AdAuthorizeService {

    @Autowired
    private RestTemplate restTemplate;

    private static final Charset utf8charset = Charset.forName("UTF-8");
    private static final Charset iso88591charset = Charset.forName("ISO-8859-1");
    private static final String webUrl = "https://twcapi.wacoal.co.th/AuthenTwc/login/user";

    public JSONObject getAuthenTwc(String username, String password) throws CustomException {
        try {
            // convert to ISO
            String formatStr = username + ":" + password;
            String strISO = enCodetoISO88591(formatStr);
            String encoded = Base64.getEncoder().encodeToString(strISO.getBytes());

            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Basic " + encoded);

            HttpEntity<String> entity = new HttpEntity<>(headers);
            ResponseEntity<String> response = restTemplate.exchange(webUrl, HttpMethod.GET, entity, String.class);
            String body =response.getBody();
            JSONObject jsonObject = new JSONObject(body);
            return jsonObject;
        } catch (Exception e) {
            throw new CustomException("Error Get Authen TWC");
        }

    }

    public String enCodetoISO88591(String text) {
        try {

            ByteBuffer inputBuffer = ByteBuffer.wrap(text.getBytes(utf8charset));
            // decode UTF-8
            CharBuffer data = utf8charset.decode(inputBuffer);
            // encode ISO-8559-1
            ByteBuffer outputBuffer = iso88591charset.encode(data);
            byte[] outputData = outputBuffer.array();

            return new String(outputData, iso88591charset);

        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
    
}
