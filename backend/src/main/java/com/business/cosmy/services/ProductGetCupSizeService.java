package com.business.cosmy.services;

import java.io.DataOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.net.URL;
import java.security.SecureRandom;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLContext;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.business.cosmy.entity.CupSizes;
import com.business.cosmy.entity.Product;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.CupSizesRepository;
import com.business.cosmy.repositories.ProductRepository;
import com.business.cosmy.repositories.jdbc.LogTokenApiCenterRepositoryJdbc;

import net.sf.json.JSONObject;

@Transactional
@Service
public class ProductGetCupSizeService {

    @Autowired
    private LogTokenApiCenterRepositoryJdbc logTokenApiCenterRepositoryJdbc;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private FunctionService functionService;

    @Autowired
    CupSizesRepository cupSizesRepository;

    public org.json.JSONArray getCupSize(String material_sku) throws CustomException {
        try {
            URL host = new URL("https://twcapitest.wacoal.co.th/apicenter/v2/api/cosmybapi/getcupsize");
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
            Map<String, Object> params = new HashMap<>();

            params.put("material_low", material_sku);
            params.put("material_hight", "");

            JSONObject obj = JSONObject.fromObject(params);
            String JSONString = obj.toString();

            String access_token = GetAccessToken();

            con = callApi(con, access_token, JSONString);

            int res_code = con.getResponseCode();
            if (res_code == 401) {
                access_token = logTokenApiCenterRepositoryJdbc.getNewToken();
                con = callApi(con, access_token, JSONString);
            }

            InputStream stream = con.getInputStream();

            String responseText = "";
            responseText = functionService.readStream(stream);
            con.disconnect();

            org.json.JSONArray jsonObject = new org.json.JSONArray(responseText);
            return jsonObject;

        } catch (Exception err) {
            throw new CustomException("Error Get Cup-Size : " + err.getMessage());
        }

    }

    private HttpsURLConnection callApi(HttpsURLConnection con, String access_token, String jSONString)
            throws IOException {
        // setHeader
        con.setDoOutput(true);
        con.setInstanceFollowRedirects(false);
        con.setRequestMethod("POST");
        con.setRequestProperty("Content-Type", "application/json");
        con.setRequestProperty("Authorization", "Bearer " + access_token);
        con.setUseCaches(false);
        con.setRequestProperty("Content-Length", String.valueOf(jSONString.length()));

        // set parameter to connection
        DataOutputStream out = new DataOutputStream(con.getOutputStream());
        out.writeBytes(jSONString);
        out.flush();
        out.close();

        return con;
    }

    public String GetAccessToken() {
        try {

            String access_token = "";

            access_token = logTokenApiCenterRepositoryJdbc.findActiveToken("cosmy");

            if (access_token.trim().equals("")) {
                access_token = logTokenApiCenterRepositoryJdbc.getNewToken();
            }

            return access_token;

        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    public void getnewCupsizeByProduct(Integer productId, String empId) throws ParseException, CustomException {

        CupSizes cupSizesData;

        SimpleDateFormat d_now = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss.SSS");
        Date now_date = d_now.parse(d_now.format(new Date()));

        BigDecimal price_0 = new BigDecimal("0.00");

        Product productInput = productRepository.findByProductId(productId);

        // get Cup-Size
        String mat_sku_6 = productInput.getProductName().substring(0, 6).concat("*");
        org.json.JSONArray itemCS = getCupSize(mat_sku_6);

        if (itemCS != null) {

            if (itemCS.getJSONObject(0).has("MAT_STYLE")) {
                // Delete CupSizes
                cupSizesRepository.deleteByProductId(productId);
            }

            for (int i = 0; i < itemCS.length(); i++) {
                // Save new cupsizes
                org.json.JSONObject obj = itemCS.getJSONObject(i);
                if (obj.has("MAT_STYLE")) {

                    if (obj.getString("MAT_STYLE") != null) {
                        cupSizesData = new CupSizes();
                        cupSizesData.setProductId(productId);
                        cupSizesData.setCup(obj.getString("ITEM_CUP"));
                        cupSizesData.setCupDesc(obj.getString("ITEM_CUP"));
                        cupSizesData.setSize(obj.getString("ITEM_SIZE"));
                        cupSizesData.setSizeDesc(obj.getString("ITEM_SIZE"));
                        cupSizesData.setCupSap(obj.getString("ITEM_CUP"));
                        cupSizesData.setSizeSap(obj.getString("ITEM_SIZE_SAP"));
                        cupSizesData.setFlagDel("0");
                        cupSizesData.setUpdatedOn(now_date);
                        cupSizesData.setPrice(price_0);
                        cupSizesData.setStockQty(0);
                        cupSizesRepository.save(cupSizesData);
                    }
                }
            }
        }

    }
}
