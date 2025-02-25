package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.CompanyResponse;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.ShippingAddress;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.repositories.CompanyRepository;
import com.business.cosmy.repositories.ShippingAddressRepository;
import com.business.cosmy.repositories.CustomerRepository;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.transaction.Transactional;

@Service
public class CompanyService {

	@Autowired
	private CompanyRepository companyRepository;

	@Autowired
	private ShippingAddressRepository shippingAddressRepository;

	@Autowired
	private CustomerRepository customerRepository;

	@Autowired
	private DatabaseLogger databaseLogger;

	@Autowired
	private ShippingAddressService shippingAddressService;

	public List<CompanyResponse> findAll() {
		List<CompanyResponse> arrayCompany = new ArrayList<>();
		List<Company> listData = companyRepository.findAll();
		for (Company data : listData) {

			List<Company> listDataSubsidiary = companyRepository.findByParentCompany(data.getCompanyId());
			if (data.getParentCompany() == null) {
				CompanyResponse response = new CompanyResponse();
				response.setCompanyId(data.getCompanyId());
				response.setCompanyName(data.getCompanyName());
				response.setCompanyDesc(data.getCompanyDesc());
				response.setFlagDel(data.getFlagDel());
				response.setCustomerSAP(data.getCustomerSAP());
				response.setParentCompany(data.getParentCompany());
				response.setSubsidiaryCompany(listDataSubsidiary);
				ShippingAddress ship = shippingAddressRepository.findByCompanyIdAndMainAddress(data.getCompanyId(),
						"1");
				response.setShippingAddress(ship);
				arrayCompany.add(response);
			}
		}
		return arrayCompany;
	}

	public List<Company> findSelectParentCompany() {
		List<Company> arrayCompany = new ArrayList<>();
		List<Company> listData = companyRepository.findAll();
		for (Company data : listData) {
			if (data.getParentCompany() == null) {
				Company response = new Company();
				response.setCompanyId(data.getCompanyId());
				response.setCompanyName(data.getCompanyName());
				response.setCompanyDesc(data.getCompanyDesc());
				response.setCustomerSAP(data.getCustomerSAP());
				response.setFlagDel(data.getFlagDel());
				arrayCompany.add(response);
			}
		}
		return arrayCompany;
	}

	public List<Company> findAllCompany() {
		return companyRepository.findAll();
	}

	public Company saveOrUpdate(Company company, String empId) throws CustomException {
		try {

			System.out.println("Received companyId: " + company.getCompanyId());
			Company companyData = companyRepository.findByCompanyId(company.getCompanyId());
			System.out.println("companyId:" + company.getCompanyId());

			Company response;
			if (companyData != null) {
				response = companyRepository.save(company);
				databaseLogger.log("updateCompany", "/company/saveOrUpdate", company, 200, response, empId);
			} else {
				company.setFlagDel("0");

				company = companyRepository.save(company);

				response = companyRepository.save(company);
				databaseLogger.log("saveCompany", "/company/saveOrUpdate", company, 200, response, empId);
			}
			return response;
		} catch (Exception e) {
			databaseLogger.log("saveOrUpdate", "/company/saveOrUpdate", company, 500, e.getMessage(), empId);
			throw new CustomException("Error Save Or Update Company");
		}
	}

	public Company updateFlagDel(Company company, String empId) {
		Company update = companyRepository.findByCompanyId(company.getCompanyId());
		if (update != null) {
			update.setFlagDel(company.getFlagDel());
			Company savedCompany = companyRepository.save(update);
			databaseLogger.log("updateFlagDel", "/company/updateFlagDel", company, 200, savedCompany, empId);
			return savedCompany;
		} else {
			RuntimeException e = new RuntimeException("Company not found");
			databaseLogger.log("updateFlagDel", "/company/updateFlagDel", company, 404, e.getMessage(), empId);
			throw e;
		}
	}

	@Transactional
	public void deleteCompany(Integer companyId, String empId) {
		try {

			List<Company> subsidiaryCompanies = companyRepository.findByParentCompany(companyId);

			if (!subsidiaryCompanies.isEmpty()) {
				companyRepository.deleteByParentCompany(companyId);
			}

			companyRepository.deleteByCompanyId(companyId);

			databaseLogger.log("deleteCompany", "/company/deleteCompany", companyId, 200, "Deleted successfully",
					empId);
		} catch (Exception e) {
			databaseLogger.log("deleteCompany", "/company/deleteCompany", companyId, 500, e.getMessage(), empId);
			throw e;
		}
	}

}
