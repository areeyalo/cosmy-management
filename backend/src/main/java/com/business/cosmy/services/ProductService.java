package com.business.cosmy.services;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ColorInactiveDTO;
import com.business.cosmy.dto.ProductColorDTO;
import com.business.cosmy.dto.ProductDTO;
import com.business.cosmy.dto.ProductResponse;
import com.business.cosmy.entity.ColorHex;
import com.business.cosmy.entity.ColorInactive;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.CupSizes;
import com.business.cosmy.entity.Customer;
import com.business.cosmy.entity.Product;
import com.business.cosmy.entity.ProductGroupCode;
import com.business.cosmy.entity.ShippingAddress;
import com.business.cosmy.entity.Unit;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.ColorInactiveRepository;
import com.business.cosmy.repositories.CupSizesRepository;
import com.business.cosmy.repositories.ProductImageRepository;
import com.business.cosmy.repositories.ProductRepository;
import com.business.cosmy.repositories.UnitRepository;
import com.business.cosmy.repositories.jdbc.ProductRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.transaction.Transactional;

@Service
public class ProductService {

	@Autowired
	ProductRepository productRepository;

	@Autowired
	ColorInactiveRepository colorInactiveRepository;

	@Autowired
	ProductRepositoryJdbc productRepositoryJdbc;

	@Autowired
	ProductImageRepository productImageRepository;

	@Autowired
	UnitRepository unitRepository;

	@Autowired
	CupSizesRepository cupSizesRepository;

	@Autowired
	ProductGetCupSizeService productGetCupSizeService;

	@Autowired
	ProductGroupCodeService productGroupCodeService;

	@Autowired
	DatabaseLogger databaseLogger;

	public Page<ProductDTO> findAll(Integer pageNo, Integer pageSize, String sortBy, String search) {
		Sort sort = Sort.by(Sort.Direction.ASC, "productId");
		Pageable paging = PageRequest.of(pageNo, pageSize, sort);
		return productRepositoryJdbc.findAll(paging, search);
	}

	public List<ProductResponse> findAll() {
		List<ProductResponse> arrayProduct = new ArrayList<>();
		List<Product> listData = productRepository.findAll();

		for (Product data : listData) {
			if (data.getProductId() != null) {
				ProductResponse response = new ProductResponse();
				response.setProductId(Long.valueOf(data.getProductId()));
				response.setProductTypeId(data.getProductTypeId());
				response.setProductName(data.getProductName());
				response.setProductDesc(data.getProductDesc());
				response.setMinPrice(data.getMinPrice());
				response.setMaxPrice(data.getMaxPrice());
				response.setCurrency(data.getCurrency());
				response.setCurrencyCode(data.getCurrencyCode());
				response.setFlagDel(data.getFlagDel());
				arrayProduct.add(response);
			}
		}

		return arrayProduct;
	}

	public List<ProductResponse> findAllSortByProductName() {
		List<ProductResponse> arrayProduct = new ArrayList<>();
		List<Product> listData = productRepositoryJdbc.findAllSortByProductName();

		for (Product data : listData) {
			if (data.getProductId() != null) {
				ProductResponse response = new ProductResponse();
				response.setProductId(Long.valueOf(data.getProductId()));
				response.setProductTypeId(data.getProductTypeId());
				response.setProductName(data.getProductName());
				response.setProductDesc(data.getProductDesc());
				response.setMinPrice(data.getMinPrice());
				response.setMaxPrice(data.getMaxPrice());
				response.setCurrency(data.getCurrency());
				response.setCurrencyCode(data.getCurrencyCode());
				response.setFlagDel(data.getFlagDel());
				arrayProduct.add(response);
			}
		}

		return arrayProduct;
	}

	public ProductDTO saveOrUpdate(ProductDTO productInput, String empId) throws CustomException {
		try {
			Unit unitData = unitRepository.findByUnitId(productInput.getUnitId());

			Product productData;
			CupSizes cupSizesData;

			SimpleDateFormat d_now = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss.SSS");
			Date now_date = d_now.parse(d_now.format(new Date()));

			BigDecimal price_0 = new BigDecimal("0.00");

			Product existingProduct = productRepository.findByProductName(productInput.getProductName());

			if (existingProduct != null) {

				// Update existing product
				existingProduct.setProductTypeId(productInput.getProductTypeId());
				existingProduct.setMinPrice(productInput.getMinPrice());
				existingProduct.setMaxPrice(productInput.getMaxPrice());
				existingProduct.setCurrency(unitData.getUnitName());
				existingProduct.setCurrencyCode(unitData.getUnitSign());
				existingProduct.setChangedOn(now_date);
				existingProduct.setChangedBy(empId);
				existingProduct.setFlagDel(productInput.getFlagDel());
				productRepository.save(existingProduct);

				databaseLogger.log("Update Product", "/product/saveOrUpdate", productInput, 200, existingProduct,
						empId);
			} else {

				// Save new product
				productData = new Product();
				productData.setProductTypeId(productInput.getProductTypeId());
				productData.setProductName(productInput.getProductName());
				productData.setProductDesc(productInput.getProductDesc());
				productData.setMinPrice(price_0);
				productData.setMaxPrice(price_0);
				productData.setCurrency(unitData.getUnitName());
				productData.setCurrencyCode(unitData.getUnitSign());
				productData.setCreatedOn(now_date);
				productData.setCreatedBy(empId);
				productData.setFlagDel(productInput.getFlagDel());

				// get Cup-Size
				String mat_sku_6 = productInput.getProductName().substring(0, 6).concat("*");
				org.json.JSONArray itemCS = productGetCupSizeService.getCupSize(mat_sku_6);
				if (itemCS != null) {
					JSONObject obj = itemCS.getJSONObject(0);
					if (obj != null) {
						if (obj.has("MAT_STYLE")) {
							if (obj.getString("MAT_STYLE") != null) {
								productData.setBuilding(obj.getString("BUILDING"));
								productData.setFloor(obj.getString("FLOOR"));
							}
						}
					}
				}
				productRepository.save(productData);

				ProductGroupCode pro_grp = productGroupCodeService
						.findAllByProdgrpCode(productInput.getProductName().substring(0, 3));
				if (pro_grp == null) {
				
					ProductGroupCode newProdGrp = new ProductGroupCode();
					newProdGrp.setProdgrpCode(productInput.getProductName().substring(0, 3));
					newProdGrp.setBusName(productInput.getBusName());
					newProdGrp.setFlagDel("0");
					newProdGrp.setCreatedOn(now_date);
					newProdGrp.setCreatedBy(empId);
					newProdGrp.setProductTypeId(productInput.getProductTypeId());

					productGroupCodeService.saveOrUpdate(newProdGrp);
				}

				if (itemCS != null) {

					for (int i = 0; i < itemCS.length(); i++) {
						// Save new cupsizes
						JSONObject obj = itemCS.getJSONObject(i);
						if (obj.has("MAT_STYLE")) {
							if (obj.getString("MAT_STYLE") != null) {
								cupSizesData = new CupSizes();
								cupSizesData.setProductId(productData.getProductId());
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

				// Product newProduct =
				// productRepository.findByProductName(productData.getProductName());
				// if (newProduct != null) {
				// // Save new product profile
				// String imagName = productInput.getProductName().trim() + "_0.jpg";
				// productImageData = new ProductImage();
				// productImageData.setProductId(Long.valueOf(newProduct.getProductId()));
				// productImageData.setImageNo(1);
				// productImageData.setFileName(imagName);
				// productImageData
				// .setFilePath("https://itemphotos.wacoal.co.th/cosmy_product_img/noimage.jpg");
				// productImageData.setImageHead(1);
				// productImageData.setColorCode("WH");
				// productImageData.setHexColorCode("#ffffff");
				// productImageData.setCreatedOn(now_date);
				// productImageData.setCreatedBy(empId);
				// productImageData.setFlagDel("0");

				// productImageRepository.save(productImageData);
				// }

				databaseLogger.log("Save Product", "/product/saveOrUpdate", productInput, 200, productData, empId);
			}

			return productInput;

		} catch (Exception e) {
			databaseLogger.log("Save Or Update", "/product/saveOrUpdate", productInput, 500, e.getMessage(), empId);
			throw new CustomException("Error Save Or Update Product");
		}
	}

	public Product updateFlagDel(Product product, String empId) {
		Product update = productRepository.findByProductId(product.getProductId());
		if (update != null) {
			update.setFlagDel(product.getFlagDel());
			Product savedProduct = productRepository.save(update);
			databaseLogger.log("updateFlagDel", "/product/updateFlagDel", product, 200, savedProduct, empId);
			return savedProduct;
		} else {
			RuntimeException e = new RuntimeException("Product not found");
			databaseLogger.log("updateFlagDel", "/product/updateFlagDel", product, 404, e.getMessage(), empId);
			throw e;
		}
	}

	@Transactional
	public void deleteProduct(Long productId, String empId) {
		try {
			productImageRepository.deleteByProductId(productId);
			productRepository.deleteByProductId(productId);
			databaseLogger.log("deleteProduct", "/product/deleteProduct", productId, 200, "Deleted successfully",
					empId);
		} catch (Exception e) {
			databaseLogger.log("deleteProduct", "/product/deleteProduct", productId, 500, e.getMessage(), empId);
			throw e;
		}
	}

	public ProductDTO findByProductId(Long productId) {

		ProductDTO productDTO = new ProductDTO();

		Product data = productRepository.findByProductId(productId);

		if (data.getProductId() != null) {

			productDTO.setProductId(Long.valueOf(data.getProductId()));
			productDTO.setProductTypeId(data.getProductTypeId());
			productDTO.setProductName(data.getProductName());
			productDTO.setProductDesc(data.getProductDesc());
			productDTO.setMinPrice(data.getMinPrice());
			productDTO.setMaxPrice(data.getMaxPrice());
			productDTO.setCurrency(data.getCurrency());
			productDTO.setCurrencyCode(data.getCurrencyCode());
			productDTO.setFlagDel(data.getFlagDel());
		}

		return productDTO;
	}

	public Product findByProductName(String productName) {

		Product data = productRepository.findByProductName(productName);

		return data;
	}


	public List<ProductColorDTO> getProductColors(BigInteger productId) {
		// ดึงข้อมูลจาก Repository
		return productRepositoryJdbc.getProductColors(productId);
	}

	
//ไม่ได้ใช้ ColorInactiveDTO ก็ไม่ได้ใช้
	public List<ColorInactiveDTO> getProductColorFlagDel(BigInteger productId) {
		// ดึงข้อมูลจาก Repository
		return productRepositoryJdbc.getProductColorFlagDel(productId);
	}

	
//main
// @Transactional
// public List<ColorInactive> saveOrUpdateProductColorFlagDel(BigInteger productId, List<ColorInactive> updateData) {
//     List<ColorInactive> resultList = new ArrayList<>();

//     for (ColorInactive colorData : updateData) {
//         ColorInactive existingColor = colorInactiveRepository.findByProductIdAndColorCode(productId, colorData.getColorCode());

//         if (existingColor != null) {
//             // อัปเดตค่า flagDel
//             existingColor.setFlagDel(colorData.getFlagDel());
//             resultList.add(colorInactiveRepository.save(existingColor));
//         } else {
//             // เพิ่มข้อมูลใหม่
//             ColorInactive newColor = new ColorInactive();
//             newColor.setProductId(productId);
//             newColor.setColorCode(colorData.getColorCode());
//             newColor.setFlagDel(colorData.getFlagDel());
//             resultList.add(colorInactiveRepository.save(newColor));
//         }
//     }

//     return resultList;
// }

@Transactional
public List<ColorInactive> saveOrUpdateProductColorFlagDel(BigInteger productId, List<ColorInactive> updateData) {
    List<ColorInactive> resultList = new ArrayList<>();

    for (ColorInactive colorData : updateData) {
        ColorInactive existingColor = colorInactiveRepository.findByProductIdAndColorCode(productId, colorData.getColorCode());

        if (existingColor != null) {
            if (colorData.getFlagDel() == null || colorData.getFlagDel().isEmpty()) {
                // 🔥 ลบออกจากฐานข้อมูล ถ้ากลับมาเปิดใช้งาน
                colorInactiveRepository.delete(existingColor);
            } else {
                // ✅ อัปเดตค่า flagDel ถ้าปิดใช้งาน
                existingColor.setFlagDel(colorData.getFlagDel());
                resultList.add(colorInactiveRepository.save(existingColor));
            }
        } else {
            if (colorData.getFlagDel() != null && !colorData.getFlagDel().isEmpty()) {
                // ✅ เพิ่มข้อมูลใหม่ ถ้าปิดใช้งาน
                ColorInactive newColor = new ColorInactive();
                newColor.setProductId(productId);
                newColor.setColorCode(colorData.getColorCode());
                newColor.setFlagDel(colorData.getFlagDel());
                resultList.add(colorInactiveRepository.save(newColor));
            }
        }
    }

    return resultList;
}

}
