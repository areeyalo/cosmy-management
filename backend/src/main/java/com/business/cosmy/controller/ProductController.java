package com.business.cosmy.controller;

import java.math.BigInteger;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import com.business.cosmy.dto.BusThreePos;
import com.business.cosmy.dto.ProductColorDTO;
import com.business.cosmy.dto.ProductDTO;
import com.business.cosmy.dto.ProductGroupCodeResponse;
import com.business.cosmy.dto.ProductImageDTO;
import com.business.cosmy.dto.ProductResponse;
import com.business.cosmy.entity.ColorInactive;
import com.business.cosmy.entity.CupSizes;
import com.business.cosmy.entity.Product;
import com.business.cosmy.entity.ProductGroupCode;
import com.business.cosmy.entity.ProductType;
import com.business.cosmy.entity.Unit;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.CupSizesRepository;
import com.business.cosmy.repositories.ProductTypeRepository;
import com.business.cosmy.repositories.jdbc.CupSizesRepositoryJdbc;
import com.business.cosmy.services.ItemSkuService;
import com.business.cosmy.services.ProductGetCupSizeService;
import com.business.cosmy.services.ProductGroupCodeService;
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
	ProductGetCupSizeService productGetCupSizeService;

	@Autowired
	ProductTypeRepository productTypeRepository;

	@Autowired
	CupSizesRepository cupSizesRepository;

	@Autowired
	CupSizesRepositoryJdbc cupSizesRepositoryJdbc;

	@Autowired
	ProductImageService productimageService;

	@Autowired
	ProductGroupCodeService productGroupCodeService;

	@Autowired
	ItemSkuService itemSkuService;

	@GetMapping("/list")
	public ResponseEntity<ProductResponse> getAllProducts(
			@RequestParam(defaultValue = "0") Integer pageNo,
			@RequestParam(defaultValue = "10") Integer pageSize,
			@RequestParam(required =  false, defaultValue = "") Integer productTypeId,
			@RequestParam(defaultValue = "productId") String sortBy,
			@RequestParam(required = false, defaultValue = "") String search) throws CustomException {
		try {

			Page<ProductDTO> response = productService.findAll(pageNo, pageSize, sortBy, productTypeId, search);
			List<ProductDTO> listProduct = response.getContent();
			for (ProductDTO pd : listProduct) {
				// find Image Path
				ProductImageDTO img = new ProductImageDTO();
				img = productImageService.findProductImageHeadDTOByProductId(pd.getProductId());
				String img_path = img.getFilePath() != null ? img.getFilePath()
						: "../assets/images/products/noimage.jpg";
				pd.setFilePath(img_path);

				// find unit Id
				Unit unit = new Unit();
				unit = unitService.findOneUnitByNameSign(pd.getCurrency(), pd.getCurrencyCode());
				pd.setUnitId(unit.getUnitId());

				// find product type name
				ProductType pdt = new ProductType();
				pdt = productTypeRepository.findByProductTypeId(pd.getProductTypeId());
				pd.setProductTypeName(pdt.getProductTypeName());

				// find cup sizes
				List<CupSizes> listOtherCupSize = cupSizesRepository.findByProductId(pd.getProductId().intValue());
				pd.setOtherCupSize(listOtherCupSize);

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

	@GetMapping("/list/allsbyname")
	public ResponseEntity<List<ProductResponse>> getListAllProductsSortByName() throws CustomException {
		try {
			List<ProductResponse> result = productService.findAllSortByProductName();
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			throw new CustomException("Cannot Get List Product Data: " + e.getMessage());
		}
	}


	@PostMapping("/saveorupdateform")
	public ResponseEntity<ProductDTO> saveOrUpdateform(@RequestBody ProductDTO productDTO, @RequestParam String empId)
			throws CustomException {
		try {
			// check image
			Product chk_product = productService.findByProductName(productDTO.getProductName());
			if (chk_product == null) {
				ProductDTO result = productService.saveOrUpdate(productDTO, empId);

				return ResponseEntity.ok(result);
			} else {
				throw new CustomException("มีข้อมูลสินค้านี้ในระบบแล้ว!!");
			}

		} catch (Exception e) {
			throw new CustomException("Cannot Add Product Data: " + e.getMessage());
		}
	}

	@PostMapping("/saveorupdatefile")
	public ResponseEntity<ProductDTO> saveOrUpdatefile(String fileData, RedirectAttributes redirectAttributes,
			@RequestParam String createdOn,
			@RequestParam String empId)
			throws CustomException {
		try {

			ProductDTO result = new ProductDTO();

			Set<BusThreePos> three_pos = new HashSet<>();
			org.json.JSONArray file_data = new org.json.JSONArray(fileData);
			if (file_data != null) {

				for (int i = 0; i < file_data.length(); i++) {

					// Save new cupsizes
					JSONObject obj = file_data.getJSONObject(i);
					ProductDTO productDTO = new ProductDTO();
					productDTO.setProductName(obj.getString("Product"));
					productDTO.setProductDesc(obj.getString("Description"));

					ProductType productType = productTypeRepository
							.findByProductTypeName(obj.getString("Product_Type"));
					productDTO.setProductTypeId(productType.getProductTypeId());

					productDTO.setFlagDel("0");
					productDTO.setUnitId(1);
					productDTO.setBusName(obj.getString("Business"));

					BusThreePos bus = new BusThreePos();
					String item_3POS = obj.getString("Product").trim().substring(0, 3);
					bus.setThreePos(item_3POS);
					bus.setBusMain(obj.getString("Business"));
					bus.setProductType(productType.getProductTypeId());
					three_pos.add(bus);

					result = productService.saveOrUpdate(productDTO, empId);
				}

				SimpleDateFormat d_now = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss.SSS");
				Date now_date = d_now.parse(d_now.format(new Date()));

				// Save CM_MAS_PRODGRP_CODE
				for (BusThreePos name : three_pos) {
					ProductGroupCode pro_grp = productGroupCodeService.findAllByProdgrpCode(name.getThreePos());
					if (pro_grp == null) {

						ProductGroupCode newProdGrp = new ProductGroupCode();
						newProdGrp.setProdgrpCode(name.getThreePos());
						newProdGrp.setBusName(name.getBusMain());
						newProdGrp.setFlagDel("0");
						newProdGrp.setCreatedOn(now_date);
						newProdGrp.setCreatedBy(empId);
						newProdGrp.setProductTypeId(name.getProductType());

						productGroupCodeService.saveOrUpdate(newProdGrp);
					}
				}
			}

			return ResponseEntity.ok(result);

		} catch (Exception e) {
			throw new CustomException("Cannot Insert from File : " + e.getMessage());
		}
	}

	@PostMapping("/updateform")
	public ResponseEntity<ProductDTO> updateform(@RequestBody ProductDTO productDTO, @RequestParam String empId)
			throws CustomException {
		try {

			ProductDTO result = productService.saveOrUpdate(productDTO, empId);
			return ResponseEntity.ok(result);

		} catch (Exception e) {
			throw new CustomException("Cannot Update Product Data: " + e.getMessage());
		}
	}

	@PutMapping("/update/setflagdel")
	public ResponseEntity<String> updateFlagDel(@RequestBody Product product, @RequestParam String empId)
			throws CustomException {
		try {
			productService.updateFlagDel(product, empId);
			return ResponseEntity.ok("success");
		} catch (Exception e) {
			throw new CustomException("Cannot Set Flag Del : " + e.getMessage());
		}
	}

	@DeleteMapping("/delete")
	public String deleteProductData(@RequestParam Long productId, @RequestParam String empId)
			throws CustomException {
		try {
			// delete cupsize
			cupSizesRepository.deleteByProductId(productId);

			// delete image
			productimageService.deleteProductImageByProductId(productId, empId);

			// delete product
			productService.deleteProduct(productId, empId);

			return "success";
		} catch (Exception e) {
			throw new CustomException("Cannot Delete Product Data : " + e.getMessage());
		}
	}

	@GetMapping("/newcupsizes")
	public String newCupSizesProductData(@RequestParam Integer productId, @RequestParam String empId)
			throws CustomException {
		try {
			productGetCupSizeService.getnewCupsizeByProduct(productId, empId);
			return "success";
		} catch (Exception e) {
			throw new CustomException("Cannot Update CupSizes >> " + e.getMessage());
		}
	}

	@GetMapping("/newmastercolors")
	public String newMasterColorsProductData(@RequestParam String productName, @RequestParam String empId)
			throws CustomException {
		try {
			itemSkuService.callProcessUpdateStockByItemStyle(productName, empId);
			return "success";
		} catch (Exception e) {
			throw new CustomException("Cannot Update Master Color >> " + e.getMessage());
		}
	}

	@GetMapping("/{productId}/colors")
	public ResponseEntity<List<ProductColorDTO>> getProductColors(@PathVariable BigInteger productId)
			throws CustomException {
		try {
			List<ProductColorDTO> colors = productService.getProductColors(productId);
			return ResponseEntity.ok(colors);
		} catch (Exception e) {
			throw new CustomException("Product Not Found : " + e.getMessage());
		}
	}

	// main
	@PostMapping("/colorflagdel/saveOrUpdate")
	public ResponseEntity<List<ColorInactive>> saveOrUpdateProductColorFlagDel(
			@RequestParam BigInteger productId,
			@RequestBody List<ColorInactive> updateData) {
		List<ColorInactive> response = productService.saveOrUpdateProductColorFlagDel(productId, updateData);
		return ResponseEntity.ok(response);
	}

	@GetMapping("list-product-group-code")
	public ResponseEntity<?> getListProductGroupCode() throws CustomException {
		try {
			List<ProductGroupCode> prd = productGroupCodeService.findAll();
			List<ProductGroupCodeResponse> new_prd = new ArrayList<>();

			int index = 1;
			for (ProductGroupCode p : prd) {
				ProductGroupCodeResponse res = new ProductGroupCodeResponse();
				res.setProdgrpCodeId(p.getProdgrpCodeId());
				res.setProdgrpCode(p.getProdgrpCode());
				res.setBusName(p.getBusName());
				res.setFlagDel(p.getFlagDel());
				res.setCreatedOn(p.getCreatedOn());
				res.setCreatedBy(p.getCreatedBy());
				res.setProductTypeId(p.getProductTypeId());
				res.setSortIndex(index);
				index++;
				new_prd.add(res);
			}
			return ResponseEntity.ok(new_prd);
		} catch (Exception e) {
			throw new CustomException("Cannot find Product Group Code: " + e.getMessage());
		}
	}

}
