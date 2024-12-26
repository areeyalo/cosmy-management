package com.business.cosmy.controller;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import com.business.cosmy.dto.ProductDTO;
import com.business.cosmy.dto.ProductImageDTO;
import com.business.cosmy.dto.ProductResponse;
import com.business.cosmy.entity.Product;
import com.business.cosmy.entity.Unit;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.DhlTrackingService;
import com.business.cosmy.services.ProductImageService;
import com.business.cosmy.services.ProductService;
import com.business.cosmy.services.UnitService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/product")
public class ProductController {

	@Autowired
	ProductService productService;

	@Autowired
	ProductImageService productImageService;

	@Autowired
	UnitService unitService;

	@Autowired
	DhlTrackingService dhlTrackingService;

	@GetMapping("/list")
	public ResponseEntity<ProductResponse> getAllProducts(
			@RequestParam(defaultValue = "0") Integer pageNo,
			@RequestParam(defaultValue = "10") Integer pageSize,
			@RequestParam(defaultValue = "productId") String sortBy,
			@RequestParam(required = false, defaultValue = "") String search) throws CustomException {
		try {

			var token = dhlTrackingService.getToken();
			System.out.println(token);

			Page<ProductDTO> response = productService.findAll(pageNo, pageSize, sortBy, search);
			List<ProductDTO> listProduct = response.getContent();
			for (ProductDTO pd : listProduct) {
				// find Image Path
				ProductImageDTO img = new ProductImageDTO();
				img = productImageService.findProductImageHeadByProductId(Math.toIntExact(pd.getProductId()));
				String img_path = img.getFilePath() != null ? img.getFilePath()
						: "../assets/images/products/noimage.jpg";
				pd.setFilePath(img_path);

				// find unit Id
				Unit unit = new Unit();
				unit = unitService.findOneUnitByNameSign(pd.getCurrency(), pd.getCurrencyCode());
				pd.setUnitId(unit.getUnitId());
			}
			ProductResponse result = new ProductResponse();
			result.setTotal(response.getTotalElements());
			result.setProductList(listProduct);
			return new ResponseEntity<>(result, HttpStatus.OK);
		} catch (Exception e) {
			throw new CustomException("Cannot Get Product Data: " + e.getMessage());
		}
	}

	@GetMapping("/list/alls")
	public ResponseEntity<List<ProductResponse>> getListAllProducts() throws CustomException {
		try {
			List<ProductResponse> result = productService.findAll();
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get List Product Data: " + e.getMessage());
		}
	}

	@PostMapping("/saveorupdateform")
	public ResponseEntity<ProductDTO> saveOrUpdateform(@RequestBody ProductDTO productDTO, @RequestParam String empId)
			throws CustomException {
		try {
			ProductDTO result = productService.saveOrUpdate(productDTO, empId);
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get Product Data: " + e.getMessage());
		}
	}

	@PostMapping("/saveorupdatefile")
	public ResponseEntity<ProductDTO> saveOrUpdatefile(String fileData, RedirectAttributes redirectAttributes,
			@RequestParam String createdOn,
			@RequestParam String empId)
			throws CustomException {
		try {

			System.out.println(fileData);

			ProductDTO result = new ProductDTO();
			return ResponseEntity.ok(result);

		} catch (Exception e) {
			throw new CustomException("Cannot Get Product Data: " + e.getMessage());
		}
	}

	@PutMapping("/update/setflagdel")
	public ResponseEntity<String> updateFlagDel(@RequestBody Product product, @RequestParam String empId)
			throws CustomException {
		try {
			productService.updateFlagDel(product, empId);
			return ResponseEntity.ok("success");
		} catch (Exception e) {
			throw new CustomException("Cannot Get Product Data: " + e.getMessage());
		}
	}

	@DeleteMapping("/delete")
	public String deleteProductData(@RequestParam Integer productId, @RequestParam String empId)
			throws CustomException {
		try {
			productService.deleteProduct(productId, empId);
			return "success";
		} catch (Exception e) {
			throw new CustomException("Cannot Delete Product Data : " + e.getMessage());
		}
	}

	// Method to convert JSON String to JSON Object without using external libraries
	private static Map<String, Object> convertStringToJsonObject(String jsonString) {
		Map<String, Object> jsonObject = new HashMap<>();
		// Use regular expression to extract key-value pairs
		Pattern pattern = Pattern.compile("\"(\\w+)\":\\s*\"?([^\"]*)\"?");
		Matcher matcher = pattern.matcher(jsonString);
		while (matcher.find()) {
			String key = matcher.group(1);
			String value = matcher.group(2);
			// Handle different value types (string, number, boolean)
			if (value.matches("\\d+")) {
				jsonObject.put(key, Integer.parseInt(value));
			} else if (value.equalsIgnoreCase("true") || value.equalsIgnoreCase("false")) {
				jsonObject.put(key, Boolean.parseBoolean(value));
			} else {
				jsonObject.put(key, value);
			}
		}
		return jsonObject;
	}

	// Method to display JSON Object
	private static void displayJsonObject(Map<String, Object> jsonObject) {
		for (Map.Entry<String, Object> entry : jsonObject.entrySet()) {
			System.out.println(entry.getKey() + ": " + entry.getValue());
		}
	}
}
