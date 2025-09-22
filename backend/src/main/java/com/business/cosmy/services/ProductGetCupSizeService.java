package com.business.cosmy.services;

import java.io.DataOutputStream;
import java.io.InputStream;
import java.math.BigDecimal;
import java.net.URL;
import java.security.SecureRandom;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLContext;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.CupSizes;
import com.business.cosmy.entity.Product;
import com.business.cosmy.repositories.CupSizesRepository;
import com.business.cosmy.repositories.ProductRepository;
import com.business.cosmy.repositories.jdbc.ProductRepositoryJdbc;
import com.business.cosmy.repositories.jdbc.UnitRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

import net.sf.json.JSONObject;

@Service
public class ProductGetCupSizeService {

	@Autowired
	UnitRepositoryJdbc unitRepositoryJdbc;

	@Autowired
	DatabaseLogger databaseLogger;

	@Autowired
	FunctionService functionService;

	@Autowired
	CupSizesRepository cupSizesRepository;

	@Autowired
	ProductRepository productRepository;

	@Autowired
	ProductRepositoryJdbc productRepositoryJdbc;

	@Value("${apicenter.get.cupsize}")
	private String API_GET_CUPSIZE;

	public void getnewCupsizeByProduct(Integer productId, String empId) throws Exception {

		CupSizes cupSizesData;

		SimpleDateFormat d_now = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss.SSS");
		Date now_date = d_now.parse(d_now.format(new Date()));

		Product productInput = new Product();
		productInput = productRepository.findByProductId(productId.longValue());

		 BigDecimal price_0 = new BigDecimal("0.00");
		 
		// get Cup-Size
		String mat_sku_6 = productInput.getProductName().substring(0, 6).concat("*");
		org.json.JSONArray itemCS = getCupSize(mat_sku_6);
		if (itemCS != null) {
			org.json.JSONObject obj = itemCS.getJSONObject(0);
			if (obj != null) {
				if (obj.has("MAT_STYLE")) {
					if (obj.getString("MAT_STYLE") != null) {
						cupSizesRepository.deleteByProductId(productId.longValue());
						productRepositoryJdbc.updateBuildingFloorByProductId(
								obj.getString("BUILDING"),
								obj.getString("FLOOR"),
								obj.getString("PICK_LOC"),
								productId.longValue());
					}
				}
			}
		}

		if (itemCS != null) {

			for (int i = 0; i < itemCS.length(); i++) {
				// Save new cupsizes
				org.json.JSONObject obj = itemCS.getJSONObject(i);
				if (obj.has("MAT_STYLE")) {
					if (obj.getString("MAT_STYLE") != null) {
						cupSizesData = new CupSizes();
						cupSizesData.setProductId(productId.longValue());
						cupSizesData.setCup(obj.getString("ITEM_CUP"));
						cupSizesData.setCupDesc(obj.getString("ITEM_CUP"));
						cupSizesData.setSize(obj.getString("ITEM_SIZE"));
						cupSizesData.setSizeDesc(obj.getString("ITEM_SIZE"));
						cupSizesData.setCupSap(obj.getString("ITEM_CUP"));
						cupSizesData.setSizeSap(obj.getString("ITEM_SIZE_SAP"));
						cupSizesData.setPriceExcvat(price_0);
						cupSizesData.setPriceIncvat(price_0);
						cupSizesData.setFlagDel("0");
						cupSizesData.setUpdatedOn(now_date);
						cupSizesData.setStockQty(0);
						cupSizesRepository.save(cupSizesData);
					}
				}
			}

			productRepositoryJdbc.processUpdatePriceProductByItemStyle(productInput.getProductName());
		}

	}

	public org.json.JSONArray getCupSize(String mat_sku_6)
			throws Exception {

		// Get Token API Center
		String token = functionService.getNewToken();

		URL url = new URL(API_GET_CUPSIZE);

		Map<String, Object> params = new HashMap<>();

		params.put("material_low", mat_sku_6);
		params.put("material_hight", "");

		JSONObject obj = JSONObject.fromObject(params);
		String JSONString = obj.toString();

		SSLContext sslContext = functionService.getAllTrustSSLContext();

		sslContext = SSLContext.getInstance("TLSv1.2");
		sslContext.init(null, null, new SecureRandom());
		if (sslContext != null) {
			// fix ssl trust issue
			HttpsURLConnection.setDefaultSSLSocketFactory(sslContext.getSocketFactory());
			HttpsURLConnection.setDefaultHostnameVerifier(functionService.getAllTrustingHostVerifier());
		}

		HttpsURLConnection con = (HttpsURLConnection) url.openConnection();

		// setHeader
		con.setRequestMethod("POST");
		con.setDoOutput(true);
		con.setDoInput(true);
		con.setInstanceFollowRedirects(false);
		con.setRequestProperty("Content-Type", "application/json; charset=utf-8");
		con.setRequestProperty("Authorization", "Bearer " + token);

		// set body length
		con.setRequestProperty("Content-Length", String.valueOf(JSONString.length()));

		// set parameter to connection
		DataOutputStream out = new DataOutputStream(con.getOutputStream());
		out.writeBytes(JSONString);
		out.flush();
		out.close();

		InputStream stream = con.getInputStream();

		String responseText = "";
		responseText = functionService.readStream(stream);
		con.disconnect();

		org.json.JSONArray myJSONArray = new org.json.JSONArray(responseText);

		return myJSONArray;
	}

}
