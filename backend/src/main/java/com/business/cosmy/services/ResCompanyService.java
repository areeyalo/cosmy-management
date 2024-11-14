
// package com.business.cosmy.services;

// import java.util.ArrayList;
// import java.util.List;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.stereotype.Service;

// import com.business.cosmy.dto.CompanyResponse;
// import com.business.cosmy.entity.ShippingAddress;
// import com.business.cosmy.exception.CustomException;
// import com.business.cosmy.repositories.ShippingAddressRepository;
// import com.business.cosmy.utils.DatabaseLogger;

// import jakarta.transaction.Transactional;

// @Service
// public class ResCompanyService {

// 	@Autowired
// 	private ShippingAddressRepository shippingaAddressRepository;
	
// 	@Autowired
// 	private DatabaseLogger databaseLogger;
	
// 	// public List<CompanyResponse> findAll(){
// 	// 	List<CompanyResponse> arrayCompany = new ArrayList<>();
// 	// 	List<Company> listData = companyRepository.findAll();
// 	// 	for(Company data :listData) {
// 	// 	List<Company> listDataSubsidiary = companyRepository.findByParentCompany(data.getCompanyCode());
// 	// 	if(data.getParentCompany() == null) {
// 	// 		CompanyResponse response = new CompanyResponse();
// 	// 		response.setCompanyId(data.getCompanyId());
// 	// 		response.setCompanyName(data.getCompanyName());
// 	// 		response.setCompanyCode(data.getCompanyCode());
// 	// 		response.setCompanyDesc(data.getCompanyDesc());
// 	// 		response.setFlagDel(data.getFlagDel());
// 	// 		response.setSubsidiaryCompany(listDataSubsidiary);
// 	// 		arrayCompany.add(response);
// 	// 	}
// 	// 	}
// 	// 	return arrayCompany;
// 	// }
	
// 	// public List<Company> findSelectParentCompany() {
// 	// 	List<Company> arrayCompany = new ArrayList<>();
// 	// 	List<Company> listData = companyRepository.findAll();
// 	// 	for(Company data :listData) {
// 	// 		if(data.getParentCompany() == null) {
// 	// 			Company response = new Company();
// 	// 			response.setCompanyId(data.getCompanyId());
// 	// 			response.setCompanyName(data.getCompanyName());
// 	// 			response.setCompanyCode(data.getCompanyCode());
// 	// 			response.setCompanyDesc(data.getCompanyDesc());
// 	// 			response.setFlagDel(data.getFlagDel());
// 	// 			arrayCompany.add(response);
// 	// 		}
// 	// 	}
// 	// 	return arrayCompany;
// 	// }
	
// 	//  public List<Company> findAllCompany(){
// 	// 	 return companyRepository.findAll();
// 	//  }
	
// 	public Company saveOrUpdate(Company company,String empId) throws CustomException {
// 	    try {
// 	        Company existingCompany = companyRepository.findByCompanyId(company.getCompanyId());
// 	        Company response;
// 	        if (existingCompany != null) {
// 	            existingCompany.setCompanyName(company.getCompanyName());
// 	            existingCompany.setCompanyDesc(company.getCompanyDesc());
// 	            existingCompany.setFlagDel(company.getFlagDel());
// 	            existingCompany.setParentCompany(company.getParentCompany());
// 	            response = companyRepository.save(existingCompany);
// 	            databaseLogger.log("updateCompany", "/company/saveOrUpdate", company, 200, response, empId);
// 	            return response;
// 	        } else {
// 	            company.setFlagDel("0");
// 	            response = companyRepository.save(company);
// 	            databaseLogger.log("saveCompany", "/company/saveOrUpdate", company, 200, response, empId);
// 	            return response;
// 	        }
// 	    } catch (Exception e) {
// 	    	databaseLogger.log("saveOrUpdate", "/company/saveOrUpdate", company, 500, e.getMessage(), empId);
// 	    	throw new CustomException("Error Save Or Update Company");
// 	    }
// 	}

// 	//original
// 	// public Company saveOrUpdate(Company company,String empId) throws CustomException {
// 	//     try {
// 	//         Company existingCompany = companyRepository.findByCompanyCode(company.getCompanyCode());
// 	//         Company response;
// 	//         if (existingCompany != null) {
// 	//             existingCompany.setCompanyName(company.getCompanyName());
// 	//             existingCompany.setCompanyDesc(company.getCompanyDesc());
// 	//             existingCompany.setFlagDel(company.getFlagDel());
// 	//             existingCompany.setParentCompany(company.getParentCompany());
// 	//             response = companyRepository.save(existingCompany);
// 	//             databaseLogger.log("updateCompany", "/company/saveOrUpdate", company, 200, response, empId);
// 	//             return response;
// 	//         } else {
// 	//             company.setFlagDel("0");
// 	//             response = companyRepository.save(company);
// 	//             databaseLogger.log("saveCompany", "/company/saveOrUpdate", company, 200, response, empId);
// 	//             return response;
// 	//         }
// 	//     } catch (Exception e) {
// 	//     	databaseLogger.log("saveOrUpdate", "/company/saveOrUpdate", company, 500, e.getMessage(), empId);
// 	//     	throw new CustomException("Error Save Or Update Company");
// 	//     }
// 	// }
	
// 	   public Company updateFlagDel(Company company,String empId) {
// 	        Company update = companyRepository.findByCompanyId(company.getCompanyId());
// 	        if (update != null) {
// 	            update.setFlagDel(company.getFlagDel());
// 	            Company savedCompany = companyRepository.save(update);
// 	            databaseLogger.log("updateFlagDel", "/company/updateFlagDel", company, 200, savedCompany, empId);
// 	            return savedCompany;
// 	        } else {
// 	            RuntimeException e = new RuntimeException("Company not found");
// 	            databaseLogger.log("updateFlagDel", "/company/updateFlagDel", company, 404, e.getMessage(), empId);
// 	            throw e;
// 	        }
// 	    }

// 		//origin
// 		// public Company updateFlagDel(Company company,String empId) {
// 	    //     Company update = companyRepository.findByCompanyCode(company.getCompanyCode());
// 	    //     if (update != null) {
// 	    //         update.setFlagDel(company.getFlagDel());
// 	    //         Company savedCompany = companyRepository.save(update);
// 	    //         databaseLogger.log("updateFlagDel", "/company/updateFlagDel", company, 200, savedCompany, empId);
// 	    //         return savedCompany;
// 	    //     } else {
// 	    //         RuntimeException e = new RuntimeException("Company not found");
// 	    //         databaseLogger.log("updateFlagDel", "/company/updateFlagDel", company, 404, e.getMessage(), empId);
// 	    //         throw e;
// 	    //     }
// 	    // }
    
// 	   @Transactional
// 	    public void deleteCompany(Integer companyId, String empId) {
// 	        try {
// 	            companyRepository.deleteByCompanyId(companyId);
// 	            databaseLogger.log("deleteCompany", "/company/deleteCompany", companyId, 200, "Deleted successfully", empId);
// 	        } catch (Exception e) {
// 	            databaseLogger.log("deleteCompany", "/company/deleteCompany", companyId, 500, e.getMessage(), empId);
// 	            throw e;
// 	        }
// 	    }

// 		//original
// 		// @Transactional
// 	    // public void deleteCompany(String companyCode, String empId) {
// 	    //     try {
// 	    //         companyRepository.deleteByCompanyCode(companyCode);
// 	    //         databaseLogger.log("deleteCompany", "/company/deleteCompany", companyCode, 200, "Deleted successfully", empId);
// 	    //     } catch (Exception e) {
// 	    //         databaseLogger.log("deleteCompany", "/company/deleteCompany", companyCode, 500, e.getMessage(), empId);
// 	    //         throw e;
// 	    //     }
// 	    // }


// }