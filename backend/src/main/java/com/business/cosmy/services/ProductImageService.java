package com.business.cosmy.services;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.ProductImageDTO;
import com.business.cosmy.dto.ProductImageResponse;
import com.business.cosmy.entity.ProductImage;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.ProductImageRepository;
import com.business.cosmy.repositories.jdbc.ProductImageRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.transaction.Transactional;

@Service
public class ProductImageService {

	@Autowired
	ProductImageRepository productImageRepository;

	@Autowired
	ProductImageRepositoryJdbc productImageRepositoryJdbc;

	@Autowired
	DatabaseLogger databaseLogger;

	public Page<ProductImageDTO> findAll(Integer pageNo, Integer pageSize, String sortBy, String search) {
		Sort sort = Sort.by(Sort.Direction.ASC, "productId");
		Pageable paging = PageRequest.of(pageNo, pageSize, sort);
		return productImageRepositoryJdbc.findAll(paging, search);
	}

	public List<ProductImageResponse> findAll() {
		List<ProductImageResponse> arrayProductImage = new ArrayList<>();
		List<ProductImage> listData = productImageRepository.findAll();
		for (ProductImage data : listData) {
			if (data.getFileName() == null || data.getFilePath() == null) {
				ProductImageResponse response = new ProductImageResponse();
				response.setImageId(data.getImageId());
				// response.setProductId(data.getProductId());
				response.setImageNo(data.getImageNo());
				response.setFileName(data.getFileName());
				response.setFilePath(data.getFilePath());
				response.setImageHead(data.getImageHead());
				response.setColorCode(data.getColorCode());
				response.setHexColorCode(data.getHexColorCode());
				response.setFlagDel(data.getFlagDel());
				arrayProductImage.add(response);
			}
		}
		return arrayProductImage;
	}

	public List<ProductImage> findAllProductImage() {
		return productImageRepository.findAll();
	}

	public ProductImageDTO findProductImageHeadByProductId(Integer productId) {
		return productImageRepositoryJdbc.findImageHeadByProductId(productId);
	}

	public List<ProductImageDTO> findListNoHeadByProductIdColorCode(Long productId, String colorCode) {
		return productImageRepositoryJdbc.findListNoHeadByProductIdColorCode(productId, colorCode);
	}

	public ProductImage findProductImageHeadByProductIdColorCode(Integer productId, String colorCode) {
		return productImageRepositoryJdbc.findImageHeadByProductIdColorCode(productId, colorCode);
	}

	public int findMaxImageNoByProductIdColorCode(Integer productId, String colorCode) {
		return productImageRepositoryJdbc.findMaxImageNoByProductIdColorCode(productId, colorCode);
	}

	public ProductImage saveOrUpdate(ProductImage productImage, String empId) throws CustomException {
		try {
			ProductImage response;
			productImage.setFlagDel("0");
			response = productImageRepository.save(productImage);
			databaseLogger.log("saveProductImage", "/productimage/saveOrUpdate", productImage, 200, response, empId);
			return response;

		} catch (Exception e) {
			databaseLogger.log("saveOrUpdate", "/productimage/saveOrUpdate", productImage, 500, e.getMessage(), empId);
			throw new CustomException("Error Save Or Update Product Type");
		}
	}

	public ProductImageDTO saveOrUpdate(ProductImageDTO productImageInput, String empId) throws CustomException {
		try {

			ProductImage productImageData;

			SimpleDateFormat d_now = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss.SSS");
			Date now_date = d_now.parse(d_now.format(new Date()));

			// Save new product profile
			productImageData = new ProductImage();
			productImageData.setProductId(productImageInput.getProductId());
			productImageData.setImageNo(productImageInput.getImageNo());
			productImageData.setFileName(productImageInput.getFileName());
			productImageData.setFilePath(productImageInput.getFilePath());
			productImageData.setFlagDel(productImageInput.getFlagDel());
			productImageData.setImageHead(productImageInput.getImageHead());
			productImageData.setColorCode(productImageInput.getColorCode());
			productImageData.setHexColorCode(productImageInput.getHexColorCode());
			productImageData.setCreatedBy(empId);
			productImageData.setCreatedOn(now_date);

			productImageRepository.save(productImageData);

			databaseLogger.log("Save Product Image", "/productimage/saveOrUpdate", productImageInput, 200,
					productImageData, empId);

			return productImageInput;

		} catch (Exception e) {
			databaseLogger.log("Save Or Update", "/productimage/saveOrUpdate", productImageInput, 500, e.getMessage(),
					empId);
			throw new CustomException("Error Save Or Update Product Image");
		}
	}

	public ProductImage updateFlagDel(ProductImage productImage, String empId) {
		System.out.println(productImage.getImageId());
		ProductImage update = productImageRepository.findByImageId(productImage.getImageId());
		if (update != null) {
			update.setFlagDel(productImage.getFlagDel());
			ProductImage savedProductImage = productImageRepository.save(update);
			databaseLogger.log("updateFlagDel", "/productimage/updateFlagDel", productImage, 200, savedProductImage,
					empId);
			return savedProductImage;
		} else {
			RuntimeException e = new RuntimeException("Image not found");
			databaseLogger.log("updateFlagDel", "/product/updateFlagDel", productImage, 404, e.getMessage(), empId);
			throw e;
		}
	}

	@Transactional
	public void deleteProductImage(Integer imageId, String empId) {
		try {
			productImageRepository.deleteByImageId(imageId);
			databaseLogger.log("deleteProductImage", "/productimage/deleteProductImage", imageId, 200,
					"Deleted successfully",
					empId);
		} catch (Exception e) {
			databaseLogger.log("deleteProductImage", "/productimage/deleteProductImage", imageId, 500,
					e.getMessage(), empId);
			throw e;
		}
	}

	@Transactional
	public void deleteProductImageByProductId(Integer productId, String empId) {
		try {
			productImageRepository.deleteByProductId(productId);
			databaseLogger.log("deleteProductImageByProductId", "/productimage/deleteProductImageByProductId",
					productId, 200,
					"Deleted successfully",
					empId);
		} catch (Exception e) {
			databaseLogger.log("deleteProductImageByProductId", "/productimage/deleteProductImageByProductId",
					productId, 500,
					e.getMessage(), empId);
			throw e;
		}
	}

	@Transactional
	public void deleteProductImageByProductIdColorCode(Integer productId, String colorCode, String empId) {
		try {
			productImageRepositoryJdbc.deleteProductImageByProductIdColorCode(productId, colorCode);
			databaseLogger.log("deleteProductImageByProductIdColorCode", "/productimage/deleteProductImageByProductIdColorCode",
					productId, 200,
					"Deleted successfully",
					empId);
		} catch (Exception e) {
			databaseLogger.log("deleteProductImageByProductIdColorCode", "/productimage/deleteProductImageByProductIdColorCode",
					productId, 500,
					e.getMessage(), empId);
			throw e;
		}
	}

}
