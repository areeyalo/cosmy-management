package com.business.cosmy.controller;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.sql.Blob;
import java.util.List;

import org.apache.commons.net.ftp.FTP;
import org.apache.commons.net.ftp.FTPClient;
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
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import com.business.cosmy.dto.ProductDTO;
import com.business.cosmy.dto.ProductImageDTO;
import com.business.cosmy.dto.ProductImageResponse;
import com.business.cosmy.entity.ProductImage;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.ProductRepository;
import com.business.cosmy.repositories.jdbc.ProductImageRepositoryJdbc;
import com.business.cosmy.repositories.jdbc.ProductRepositoryJdbc;
import com.business.cosmy.services.ProductImageService;
import com.business.cosmy.services.ProductService;
import com.business.cosmy.services.UnitService;

import jakarta.validation.Valid;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/productimage")
public class ProductImageController {

	@Autowired
	ProductImageService productimageService;

	@Autowired
	ProductRepositoryJdbc productRepositoryJdbc;

	@Autowired
	ProductService productService;

	@Autowired
	UnitService unitService;

	@Autowired
	ProductImageRepositoryJdbc productImageRepositoryJdbc;

	@GetMapping("/list")
	public ResponseEntity<ProductImageResponse> getAllProductImages(
			@RequestParam(defaultValue = "0") Integer pageNo,
			@RequestParam(defaultValue = "10") Integer pageSize,
			@RequestParam(defaultValue = "productId") String sortBy,
			@RequestParam(required = false, defaultValue = "") String search) throws CustomException {
		try {
			Page<ProductImageDTO> response = productimageService.findAll(pageNo, pageSize, sortBy, search);
			List<ProductImageDTO> listProductImage = response.getContent();
			for (ProductImageDTO pd : listProductImage) {

				// set list image
				List<ProductImageDTO> listOtherImage = productimageService
						.findListNoHeadByProductIdColorCode(pd.getProductId(), pd.getColorCode());
				if (listOtherImage.size() > 0) {
					pd.setOtherImages(listOtherImage);
				}

				// set flag no image
				if (pd.getFilePath().contains("noimage")) {
					pd.setFlagNoImage("Y");
				} else {
					pd.setFlagNoImage("N");
				}
			}
			ProductImageResponse result = new ProductImageResponse();
			result.setTotal(response.getTotalElements());
			result.setImageList(listProductImage);
			return new ResponseEntity<>(result, HttpStatus.OK);
		} catch (Exception e) {
			throw new CustomException("Cannot Get ProductImage Data: " + e.getMessage());
		}
	}

	@PostMapping("/saveorupdate")
	public ResponseEntity<ProductImageDTO> saveOrUpdate(MultipartFile[] file, RedirectAttributes redirectAttributes,
			@Valid ProductImageDTO productimageDTO,
			@RequestParam String empId)
			throws CustomException {
		try {

			ProductImageDTO returnResult = new ProductImageDTO();

			ProductDTO product = new ProductDTO();
			product = productService.findByProductId(productimageDTO.getProductId());

			// get product image
			ProductImage p_img = new ProductImage();
			p_img = productimageService.findProductImageHeadByProductIdColorCode(
					productimageDTO.getProductId().intValue(), productimageDTO.getColorCode());

			// get max image no.
			int maxNo = productimageService.findMaxImageNoByProductIdColorCode(
					Math.toIntExact(productimageDTO.getProductId()), productimageDTO.getColorCode());

			for (MultipartFile file_i : file) {

				maxNo++;

				// set image no.
				productimageDTO.setImageNo(maxNo);

				// set file name
				String filename = product.getProductName() + "_" + productimageDTO.getColorCode() + "_" + maxNo
						+ ".jpg";
				productimageDTO.setFileName(filename);

				// set path file
				String pathfile = "https://itemphotos.wacoal.co.th/cosmy_product_img/" + filename;
				productimageDTO.setFilePath(pathfile);

				// set flag delete
				productimageDTO.setFlagDel("0");

				// set flag imahe head
				productimageDTO.setImageHead(maxNo == 1 ? 1 : 0);

				// upload image to server
				UploadImageToServer(file_i, filename);

				ProductImageDTO result = productimageService.saveOrUpdate(productimageDTO, empId);
				returnResult = result;
			}

			return ResponseEntity.ok(returnResult);

		} catch (Exception e) {
			throw new CustomException("Cannot Get ProductImage Data: " + e.getMessage());
		}
	}

	@PostMapping("/updateimagehead")
	public ResponseEntity<String> updateImageHead(@RequestBody ProductImageDTO productImageDTO,
			@RequestParam String empId)
			throws CustomException {
		try {
			Integer pdi = productImageDTO.getProductId().intValue();
			ProductImage image_head = productimageService.findProductImageHeadByProductIdColorCode(pdi,
					productImageDTO.getColorCode());

			productImageRepositoryJdbc.updateImageHead(1, productImageDTO.getImageId(), empId);
			productImageRepositoryJdbc.updateImageHead(0, image_head.getImageId(), empId);

			return ResponseEntity.ok("success");
		} catch (Exception e) {
			throw new CustomException("Cannot Get ProductImage Data: " + e.getMessage());
		}
	}

	@PutMapping("/update/setflagdel")
	public ResponseEntity<String> updateFlagDel(@RequestBody ProductImage productimage, @RequestParam String empId)
			throws CustomException {
		try {
			productimageService.updateFlagDel(productimage, empId);
			return ResponseEntity.ok("success");
		} catch (Exception e) {
			throw new CustomException("Cannot Get ProductImage Data: " + e.getMessage());
		}
	}

	@DeleteMapping("/delete")
	public String deleteProductImageData(@RequestParam Integer imageId, @RequestParam String empId)
			throws CustomException {
		try {
			productimageService.deleteProductImage(imageId, empId);
			return "success";
		} catch (Exception e) {
			throw new CustomException("Cannot Delete ProductImage Data : " + e.getMessage());
		}
	}

	@DeleteMapping("/deleteall")
	public String deleteProductImageAllData(@RequestParam Integer productId, @RequestParam String colorCode,
			@RequestParam String empId)
			throws CustomException {
		try {
			productimageService.deleteProductImageByProductIdColorCode(productId, colorCode, empId);
			return "success";
		} catch (Exception e) {
			throw new CustomException("Cannot Delete ProductImage All Data : " + e.getMessage());
		}
	}

	private void UploadImageToServer(MultipartFile file, String productName) {

		// Upload
		String ftpAddress = "twcwebpanel2.wacoal.co.th";
		String ftpUser = "itemphotos@wacoal.co.th";
		String ftpPassword = "item@photos*1";

		if (file != null) {
			int port = 21;

			FTPClient ftpClient = new FTPClient();
			try {
				ftpClient.connect(ftpAddress, port);
				ftpClient.login(ftpUser, ftpPassword);
				ftpClient.enterLocalPassiveMode();
				ftpClient.setFileType(FTP.BINARY_FILE_TYPE);

				InputStream inputStream = new BufferedInputStream(file.getInputStream());
				System.out.println("Start uploading first file");

				boolean done = ftpClient.storeFile("/" + productName,
						inputStream);

				if (done) {
					System.out.println("The first file is uploaded successfully.");
				}

			} catch (IOException ex) {
				System.out.println("Error: " + ex.getMessage());
				ex.printStackTrace();
			} finally {
				try {
					if (ftpClient.isConnected()) {
						ftpClient.logout();
						ftpClient.disconnect();
					}
				} catch (IOException ex) {
					ex.printStackTrace();
				}
			}
		}
	}

}
