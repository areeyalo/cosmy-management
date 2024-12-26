package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ProductDTO;
import com.business.cosmy.dto.ProductResponse;
import com.business.cosmy.entity.ColorHex;
import com.business.cosmy.entity.Product;
import com.business.cosmy.entity.ProductImage;
import com.business.cosmy.entity.Unit;
import com.business.cosmy.exception.CustomException;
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
	ProductRepositoryJdbc productRepositoryJdbc;

	@Autowired
	ProductImageRepository productImageRepository;

	@Autowired
	UnitRepository unitRepository;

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

	public ProductDTO saveOrUpdate(ProductDTO productInput, String empId) throws CustomException {
		try {
			Unit unitData = unitRepository.findByUnitId(productInput.getUnitId());

			Product productData;
			ProductImage productImageData;

			Product existingProduct = productRepository.findByProductName(productInput.getProductName());

			if (existingProduct != null) {

				// Update existing product
				existingProduct.setProductTypeId(productInput.getProductTypeId());
				existingProduct.setProductName(productInput.getProductName());
				existingProduct.setProductDesc(productInput.getProductDesc());
				existingProduct.setMinPrice(productInput.getMinPrice());
				existingProduct.setMaxPrice(productInput.getMaxPrice());
				existingProduct.setCurrency(unitData.getUnitName());
				existingProduct.setCurrencyCode(unitData.getUnitSign());
				existingProduct.setChangedOn(productInput.getCreatedOn());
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
				productData.setMinPrice(productInput.getMinPrice());
				productData.setMaxPrice(productInput.getMaxPrice());
				productData.setCurrency(unitData.getUnitName());
				productData.setCurrencyCode(unitData.getUnitSign());
				productData.setBuilding(productInput.getBuilding());
				productData.setFloor(productInput.getFloor());
				productData.setCreatedOn(productInput.getCreatedOn());
				productData.setCreatedBy(empId);
				productData.setFlagDel(productInput.getFlagDel());
				productRepository.save(productData);

				Product newProduct = productRepository.findByProductName(productData.getProductName());
				if (newProduct != null) {
					// Save new product profile
					String imagName = productInput.getProductName().trim() + "_0.jpg";
					productImageData = new ProductImage();
					productImageData.setProductId(Long.valueOf(newProduct.getProductId()));
					productImageData.setImageNo(1);
					productImageData.setFileName(imagName);
					productImageData.setFilePath("https://itemphotos.wacoal.co.th/cosmy_product_img/noimage.jpg");
					productImageData.setImageHead(1);
					productImageData.setColorCode("WH");
					productImageData.setHexColorCode("#ffffff");
					productImageData.setCreatedOn(productInput.getCreatedOn());
					productImageData.setCreatedBy(empId);
					productImageData.setFlagDel("0");

					productImageRepository.save(productImageData);
				}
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
	public void deleteProduct(Integer productId, String empId) {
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
}
