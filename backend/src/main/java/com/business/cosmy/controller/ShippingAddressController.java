package com.business.cosmy.controller;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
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

import com.business.cosmy.dto.CompanyResponse;
import com.business.cosmy.dto.ReqCompanyDTO;
//import com.business.cosmy.dto.ResCompanyDTO;
// import com.business.cosmy.dto.ReqCompanyDTO;
import com.business.cosmy.dto.ShippingAddressDTO;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.ShippingAddress;
//import com.business.cosmy.entity.ShippingAddress;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.CompanyService;
import com.business.cosmy.services.ShippingAddressService;

//import com.business.cosmy.services.ShippingAddressService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/shippingaddress")
public class ShippingAddressController {
    @Autowired
		ShippingAddressService shippingAddressService;

    @GetMapping("/list")
    public ResponseEntity<List<ShippingAddressDTO>> getAllShippingAddress() throws CustomException {
        try {
            List<ShippingAddressDTO> result = shippingAddressService.findAll();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get ShippingAddress Data: " + e.getMessage());
        }
    }


    // @GetMapping("/shipchild")
    // public ResponseEntity<ShippingAddress> getShippingAddressByParentCompany(@PathVariable Integer parentCompany) {
    //     ShippingAddress shippingAddress = shippingAddressService.findByParentCompany(parentCompany);
    //     if (shippingAddress != null) {
    //         return ResponseEntity.ok(shippingAddress);
    //     } else {
    //         return ResponseEntity.notFound().build();
    //     }
    // }


    @PostMapping("/saveorupdate")
    public ResponseEntity<ShippingAddress> saveOrUpdate(@RequestBody ShippingAddress shippingAddress, @RequestParam Integer empId)
            throws CustomException {
        try {
            //Company result = companyService.saveOrUpdate(company, empId);
            ShippingAddress result = shippingAddressService.saveOrUpdate(shippingAddress, empId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            System.out.println(e.getMessage());
            throw new CustomException("Cannot Get Company Data: " + e.getMessage());
        }
    }

    @DeleteMapping("/delete")
	    public String deleteShippingData(@RequestParam Integer companyId,@RequestParam String empId) throws CustomException {
	        try {
	        	shippingAddressService.deleteShipping(companyId,empId);
	            return "success";
	        } catch (Exception e) {
	            throw new CustomException("Cannot Delete Company Data : " + e.getMessage());
	        }
	    }
}
