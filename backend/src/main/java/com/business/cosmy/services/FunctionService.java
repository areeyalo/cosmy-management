package com.business.cosmy.services;

import java.io.BufferedReader;
import java.io.DataOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.KeyManagementException;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.security.cert.X509Certificate;

import javax.net.ssl.HostnameVerifier;
import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSession;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.LogTokenApicenter;
import com.business.cosmy.repositories.jdbc.LogTokenApicenterJdbc;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonElement;
import com.google.gson.JsonParser;

@Service
public class FunctionService {

    @Autowired
    LogTokenApicenterJdbc logTokenApicenterJdbc;

    public static SSLContext getAllTrustSSLContext() {
        SSLContext sc = null;
        try {
            TrustManager[] trustAllCerts = new TrustManager[] { new X509TrustManager() {
                public java.security.cert.X509Certificate[] getAcceptedIssuers() {
                    return null;
                }

                public void checkClientTrusted(X509Certificate[] certs, String authType) {
                }

                public void checkServerTrusted(X509Certificate[] certs, String authType) {
                }

            } };
            sc = SSLContext.getInstance("SSL");
            sc.init(null, trustAllCerts, new java.security.SecureRandom());

        } catch (KeyManagementException ex) {
            System.out.println("Error In FunctionService : " + ex.getMessage());
        } catch (NoSuchAlgorithmException ex) {
            System.out.println("Error In FunctionService : " + ex.getMessage());
        }
        return sc;
    }

    public static HostnameVerifier getAllTrustingHostVerifier() {

        // Create all-trusting host name verifier
        HostnameVerifier allHostsValid = new HostnameVerifier() {
            public boolean verify(String hostname, SSLSession session) {
                return true;
            }
        };
        // return the all-trusting host verifier
        return allHostsValid;

    }

    public String getActiveToken() throws Exception {

        String access_token = "";

        LogTokenApicenter token = logTokenApicenterJdbc.findActiveAccessToken();

        if (token != null) {
            access_token = token.getAccessToken();
        }

        if (access_token == null) {
            access_token = getNewToken();
        } else if (access_token.equals("")) {
            access_token = getNewToken();
        }

        return access_token;
    }

    public String getNewToken() throws Exception {

        URL host = new URL("https://twcapitest.wacoal.co.th/apicenter/v1/token");
        URL url = new URL(host, "");

        SSLContext sslContext = FunctionService.getAllTrustSSLContext();

        sslContext = SSLContext.getInstance("TLSv1.2");
        sslContext.init(null, null, new SecureRandom());
        if (sslContext != null) {
            // fix ssl trust issue
            HttpsURLConnection.setDefaultSSLSocketFactory(sslContext.getSocketFactory());
            HttpsURLConnection.setDefaultHostnameVerifier(FunctionService.getAllTrustingHostVerifier());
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
        responseText = readStream(stream);
        con.disconnect();

        org.json.JSONObject json = new org.json.JSONObject(responseText);

        logTokenApicenterJdbc.SaveAccessToken(json);

        String access_token = json.getString("access_token");

        return access_token;
    }

    public String readStream(InputStream stream) throws IOException {
        try (BufferedReader in = new BufferedReader(new InputStreamReader(stream, "UTF-8"));) {
            String inputLine;
            String responseText = "";
            StringBuffer content = new StringBuffer();
            while ((inputLine = in.readLine()) != null) {
                content.append(inputLine);
            }
            responseText = content.toString();
            return prettyPrintjson(responseText);
        }
    }

    public String prettyPrintjson(String jsonString) {
        JsonParser parser = new JsonParser();
        Gson gson = new GsonBuilder().setPrettyPrinting().create();

        JsonElement el = parser.parse(jsonString);
        jsonString = gson.toJson(el); // done
        return jsonString;
    }

}
