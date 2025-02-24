package com.business.cosmy.repositories.impl;

import java.io.BufferedReader;
import java.io.DataOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.MalformedURLException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.KeyManagementException;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLContext;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.entity.CosmyLogToken;
import com.business.cosmy.repositories.jdbc.LogTokenApiCenterRepositoryJdbc;
import com.business.cosmy.services.FunctionService;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonElement;
import com.google.gson.JsonParser;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class LogTokenApiCenterRepositoryJdbcImpl implements LogTokenApiCenterRepositoryJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    private FunctionService functionService;

    @Autowired
    public LogTokenApiCenterRepositoryJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public String findActiveToken(String search) {

        String access_token = "";
        String baseSql = " SELECT TOP 1 * FROM [CM_LOG_TOKEN] ";

        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            baseSql += " WHERE GETDATE() < EXPIRES AND USERNAME=?";
        }

        baseSql += " ORDER BY TIME_STAMP DESC";

        List<CosmyLogToken> tokenList = new ArrayList<>();

        try {
            tokenList = jdbcTemplate.query(baseSql, new BeanPropertyRowMapper<>(CosmyLogToken.class), search);
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        for (CosmyLogToken tk : tokenList) {
            access_token = tk.getAccessToken();
        }

        return access_token;
    }

    @Override
    public String getNewToken() throws IOException, NoSuchAlgorithmException, KeyManagementException {

        URL host = new URL("https://twcapitest.wacoal.co.th/apicenter/v1/token");
        URL url = new URL(host, "");

        SSLContext sslContext = functionService.getAllTrustSSLContext();

        sslContext = SSLContext.getInstance("TLSv1.2");
        sslContext.init(null, null, new SecureRandom());

        if (sslContext != null) {
            // fix ssl trust issue
            HttpsURLConnection.setDefaultSSLSocketFactory(sslContext.getSocketFactory());
            HttpsURLConnection.setDefaultHostnameVerifier(functionService.getAllTrustingHostVerifier());
        }

        HttpsURLConnection con = (HttpsURLConnection) url.openConnection();
        String urlParameters = "grant_type=password&username=cosmy&password=cosmy%401&client_id=APICENTER_V1&client_secret=QVBJQ0VOVEVSX1YxQDIwMjJfMDlfMDg%3D&=";
        // setHeader
        byte[] postData = urlParameters.getBytes(StandardCharsets.UTF_8);
        int postDataLength = postData.length;

        con.setDoOutput(true);
        con.setInstanceFollowRedirects(false);
        con.setRequestMethod("POST");
        con.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
        con.setRequestProperty("charset", "utf-8");
        con.setRequestProperty("Content-Length", Integer.toString(postDataLength));
        con.setUseCaches(false);
        // info
        // set parameter to connection
        try (DataOutputStream out = new DataOutputStream(con.getOutputStream())) {
            out.write(postData);
            out.flush();
            out.close();
        }

        InputStream stream = con.getInputStream();

        String responseText = "";
        responseText = functionService.readStream(stream);

        insertNewToken(responseText);

        con.disconnect();
        return responseText;
    }

    private int insertNewToken(String responseText) {

        String insertQuery = "INSERT INTO [CM_LOG_TOKEN] ([USERNAME], [ACCESS_TOKEN], [TOKEN_TYPE], [EXPIRES_IN], "
                + "[REFRESH_TOKEN], [CLIENT_ID], [ISSUED], [EXPIRES], [TIME_STAMP]) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, GETDATE())";

        int insertCount = 0;

        org.json.JSONObject jsonObject = new org.json.JSONObject(responseText);

        String userName = jsonObject.getString("userName");
        String access_token = jsonObject.getString("access_token");
        String token_type = jsonObject.getString("token_type");
        int expires_in = jsonObject.getInt("expires_in");
        String refresh_token = jsonObject.getString("refresh_token");
        String client_id = jsonObject.getString("as:client_id");
        String issued_txt = jsonObject.getString(".issued");
        String expires_txt = jsonObject.getString(".expires");

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("EEE, d MMM yyyy hh:mm:ss z", Locale.ENGLISH);

        LocalDate issued = LocalDate.parse(issued_txt, formatter);
        LocalDate expires = LocalDate.parse(expires_txt, formatter);

        insertCount += jdbcTemplate.update(insertQuery, userName, access_token, token_type, expires_in,
                refresh_token, client_id, issued, expires);

        return insertCount;

    }

}
