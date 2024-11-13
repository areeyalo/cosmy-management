package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.CompanyResponse;
import com.business.cosmy.dto.ReqCompanyDTO;
import com.business.cosmy.dto.ShippingAddressDTO;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.ShippingAddress;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.CompanyRepository;
import com.business.cosmy.repositories.ShippingAddressRepository;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.transaction.Transactional;

@Service
public class ShippingAddressService {
    
    @Autowired
    private ShippingAddressRepository shippingAddressRepository;

    @Autowired
	private CompanyRepository companyRepository;

    @Autowired
	private DatabaseLogger databaseLogger;

    public List<ShippingAddressDTO> findAll(){
		List<ShippingAddressDTO> arrayShippingAddress = new ArrayList<>();
		List<ShippingAddress> listData = shippingAddressRepository.findAll();
		for(ShippingAddress data :listData) {

		List<ShippingAddress> listDataSubsidiary = shippingAddressRepository.findByCompanyId(data.getCompanyId());
		if(data.getShipNo() == null) {
			ShippingAddressDTO response = new ShippingAddressDTO();
			response.setCompanyId(data.getCompanyId());
			response.setShipAddress(data.getShipAddress());
			response.setShipDistrict(data.getShipDistrict());
			response.setShipProvince(data.getShipProvince());
            response.setShipPostcode(data.getShipPostcode());
            response.setShipPhone(data.getShipPhone());
            response.setShipNo(data.getShipNo());
			// response.setFlagDel(data.getFlagDel());
			// response.setSubsidiaryCompany(listDataSubsidiary);
			arrayShippingAddress.add(response);
		}
		}
		return arrayShippingAddress;
	}

    // public ShippingAddress findByParentCompany(Integer parentCompany) {
    //     return shippingAddressRepository.findByParentCompany(parentCompany);
    // }

    public ShippingAddress saveOrUpdate(ShippingAddress shippingAddress, Integer companyId) throws CustomException {
        try {
            ShippingAddress result = new ShippingAddress();
            ShippingAddress existingShipping = shippingAddressRepository.findByShipNo(shippingAddress.getShipNo());

            if (existingShipping != null) {
                // Update existing Shipping Address
                existingShipping.setShipPhone(shippingAddress.getShipPhone());
                existingShipping.setShipAddress(shippingAddress.getShipAddress());
                existingShipping.setShipDistrict(shippingAddress.getShipDistrict());
                existingShipping.setShipProvince(shippingAddress.getShipProvince());
                existingShipping.setShipPostcode(shippingAddress.getShipPostcode());
    

                result = shippingAddressRepository.save(existingShipping);
                //databaseLogger.log("updateShippingAddress", "/shippingAddress/saveOrUpdate", shipping, 200, existingShipping, shipNo);
            } else {
                // Create new Shipping Address
                ShippingAddress newShipping = new ShippingAddress();
                newShipping.setShipPhone(shippingAddress.getShipPhone());
                newShipping.setShipAddress(shippingAddress.getShipAddress());
                newShipping.setShipDistrict(shippingAddress.getShipDistrict());
                newShipping.setShipProvince(shippingAddress.getShipProvince());
                newShipping.setShipPostcode(shippingAddress.getShipPostcode());
                newShipping.setCompanyId(shippingAddress.getCompanyId());
                newShipping.setMainAddress("1");

                result = shippingAddressRepository.save(newShipping);
                //databaseLogger.log("saveShippingAddress", "/shippingAddress/saveOrUpdate", newShipping, 200, newShipping, shipNo);
            }

            return result;
        } catch (Exception e) {
            System.out.println(e.getMessage());
            //databaseLogger.log("saveOrUpdateError", "/shippingAddress/saveOrUpdate", shipping, 500, e.getMessage(), shipNo);
            throw new CustomException("Error Save Or Update Shipping Address");
        }
    }

    @Transactional
	    public void deleteShipping(Integer companyId, String empId) {
	        try {
	            shippingAddressRepository.deleteByCompanyId(companyId);
	            //databaseLogger.log("deleteShipping", "/company/deleteCompany", companyId, 200, "Deleted successfully", empId);
	        } catch (Exception e) {
	            //databaseLogger.log("deleteShipping", "/company/deleteCompany", companyId, 500, e.getMessage(), empId);
	            throw e;
	        }
	    }
}
