package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.CompanyResponse;
import com.business.cosmy.dto.ReqCompanyDTO;
import com.business.cosmy.dto.ResCompanyDTO;
import com.business.cosmy.entity.Company;
import com.business.cosmy.entity.Customer;
import com.business.cosmy.entity.CustomerProfile;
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
	// ori
	public List<CompanyResponse> findAll(){
		List<CompanyResponse> arrayCompany = new ArrayList<>();
		List<Company> listData = companyRepository.findAll();
		for(Company data :listData) {

		List<Company> listDataSubsidiary = companyRepository.findByParentCompany(data.getCompanyId());
		if(data.getParentCompany() == null) {
			CompanyResponse response = new CompanyResponse();
			response.setCompanyId(data.getCompanyId());
			response.setCompanyName(data.getCompanyName());
			response.setCompanyCode(data.getCompanyCode());
			response.setCompanyDesc(data.getCompanyDesc());
			response.setFlagDel(data.getFlagDel());
			response.setCustomerSAP(data.getCustomerSAP());
			response.setParentCompany(data.getParentCompany());
			response.setSubsidiaryCompany(listDataSubsidiary);

			ShippingAddress ship =shippingAddressRepository.findByCompanyIdAndMainAddress(data.getCompanyId(), "1");
			response.setShippingAddress(ship);
arrayCompany.add(response);
		}
		}
		return arrayCompany;
	}

// 	//ver p'som ที่ให้เพิ่ม check null || length ผลลัพธ์คือ เพิ่มบริษัทหลักได้แบบไม่มีบริษัทย่อยทั้งหมดมาแสดง แต่เพิ่มบริษัทย่อยไม่ได้
// 	public List<CompanyResponse> findAll() {
//     List<CompanyResponse> arrayCompany = new ArrayList<>();
//     List<Company> listData = companyRepository.findAll();

//     for (Company data : listData) {
//         List<Company> listDataSubsidiary = new ArrayList<>();

//         // ตรวจสอบว่า ParentCompany ไม่เป็น null และมีความยาว > 0
//         if (data.getParentCompany() != null && !data.getParentCompany().isEmpty()) {
//             listDataSubsidiary = companyRepository.findByParentCompany(data.getCompanyCode());
//         }

//         // ตรวจสอบว่าบริษัทที่เพิ่มมามี ParentCompany เป็น null
//         if (data.getParentCompany() == null) {
//             CompanyResponse response = new CompanyResponse();
//             response.setCompanyId(data.getCompanyId());
//             response.setCompanyName(data.getCompanyName());
//             response.setCompanyCode(data.getCompanyCode());
//             response.setCompanyDesc(data.getCompanyDesc());
//             response.setFlagDel(data.getFlagDel());

//             // เพิ่มบริษัทย่อยในกรณีที่มีบริษัทย่อย
//             response.setSubsidiaryCompany(listDataSubsidiary);
//             arrayCompany.add(response);
//         }
//     }
//     return arrayCompany;
// }
	


	// public List<Company> findSelectParentCompany() {
	// 	List<Company> arrayCompany = new ArrayList<>();
	// 	List<Company> listData = companyRepository.findAll();
	// 	for(Company data :listData) {
	// 		if(data.getParentCompany() == null) {
	// 			Company response = new Company();
	// 			response.setCompanyId(data.getCompanyId());
	// 			response.setCompanyName(data.getCompanyName());
	// 			response.setCompanyId(data.getCompanyId());
	// 			response.setCompanyDesc(data.getCompanyDesc());
	// 			response.setFlagDel(data.getFlagDel());
	// 			arrayCompany.add(response);
	// 		}
	// 	}
	// 	return arrayCompany;
	// }

	// origina
	public List<Company> findSelectParentCompany() {
		List<Company> arrayCompany = new ArrayList<>();
		List<Company> listData = companyRepository.findAll();
		for(Company data :listData) {
			if(data.getParentCompany() == null) {
				Company response = new Company();
				response.setCompanyId(data.getCompanyId());
				response.setCompanyName(data.getCompanyName());
				response.setCompanyCode(data.getCompanyCode());
				response.setCompanyDesc(data.getCompanyDesc());
				response.setFlagDel(data.getFlagDel());
				arrayCompany.add(response);
			}
		}
		return arrayCompany;
	}
	
	 public List<Company> findAllCompany(){
		 return companyRepository.findAll();
	 }

	//ที่ใช้ให้ได้ผลล่า
	public Company saveOrUpdate(Company company, String empId) throws CustomException {
		try {

			System.out.println("Received companyId: " + company.getCompanyId());
			Company companyData = companyRepository.findByCompanyId(company.getCompanyId());
			System.out.println("companyId:" + company.getCompanyId());
			
			Company response;
			if (companyData != null) {
				// อัปเดตข้อมูลบริษัทที่มีอยู่
				
				// companyData.setCompanyName(company.getCompanyName());
				// companyData.setCompanyDesc(company.getCompanyDesc());
				// companyData.setFlagDel(company.getFlagDel());
				// companyData.setParentCompany(company.getParentCompany());
				
				// ตั้งค่า companyCode ให้เท่ากับ companyId
				//companyData.setCompanyCode(String.valueOf(companyData.getCompanyId()));
				
				response = companyRepository.save(company);
				databaseLogger.log("updateCompany", "/company/saveOrUpdate", company, 200, response, empId);
			} else {
				// สร้างบริษัทใหม่
				company.setFlagDel("0");
				
				// บันทึกครั้งแรกต้องตั้งค่า companyCode ให้เป็นค่าเดียวกับ companyId
				company = companyRepository.save(company);  // ต้องบันทึกก่อนเพื่อให้ companyId ถูกสร้างขึ้น
				company.setCompanyCode(String.valueOf(company.getCompanyId()));
				
				response = companyRepository.save(company); // บันทึกอีกครั้งหลังตั้งค่า companyCode
				databaseLogger.log("saveCompany", "/company/saveOrUpdate", company, 200, response, empId);
			}
			return response;
		} catch (Exception e) {
			databaseLogger.log("saveOrUpdate", "/company/saveOrUpdate", company, 500, e.getMessage(), empId);
			throw new CustomException("Error Save Or Update Company");
		}
	}

	// //ที่ใช้ให้ได้ผล
	// public Company saveOrUpdate(Company company, String empId) throws CustomException {
	// 	try {

	// 		Company companyData = companyRepository.findByCompanyId(company.getCompanyId());
	// 		Company response;
	// 		if (companyData != null) {
	// 			// อัปเดตข้อมูลบริษัทที่มีอยู่
	// 			companyData.setCompanyName(company.getCompanyName());
	// 			companyData.setCompanyDesc(company.getCompanyDesc());
	// 			companyData.setFlagDel(company.getFlagDel());
	// 			companyData.setParentCompany(company.getParentCompany());
				
	// 			// ตั้งค่า companyCode ให้เท่ากับ companyId
	// 			companyData.setCompanyCode(String.valueOf(companyData.getCompanyId()));
				
	// 			response = companyRepository.save(companyData);
	// 			databaseLogger.log("updateCompany", "/company/saveOrUpdate", company, 200, response, empId);
	// 		} else {
	// 			// สร้างบริษัทใหม่
	// 			company.setFlagDel("0");
				
	// 			// บันทึกครั้งแรกต้องตั้งค่า companyCode ให้เป็นค่าเดียวกับ companyId
	// 			company = companyRepository.save(company);  // ต้องบันทึกก่อนเพื่อให้ companyId ถูกสร้างขึ้น
	// 			company.setCompanyCode(String.valueOf(company.getCompanyId()));
				
	// 			response = companyRepository.save(company); // บันทึกอีกครั้งหลังตั้งค่า companyCode
	// 			databaseLogger.log("saveCompany", "/company/saveOrUpdate", company, 200, response, empId);
	// 		}
	// 		return response;
	// 	} catch (Exception e) {
	// 		databaseLogger.log("saveOrUpdate", "/company/saveOrUpdate", company, 500, e.getMessage(), empId);
	// 		throw new CustomException("Error Save Or Update Company");
	// 	}
	// }
	
	
	// ที่ใช้อยู่เป็นหลัก
	// public Company saveOrUpdate(Company company,String empId) throws CustomException {
	//     try {
	//         Company companyData = companyRepository.findByCompanyId(company.getCompanyId());
	//         Company response;
	//         if (companyData != null) {
	//             companyData.setCompanyName(company.getCompanyName());
	//             companyData.setCompanyDesc(company.getCompanyDesc());
	//             companyData.setFlagDel(company.getFlagDel());
	//             companyData.setParentCompany(company.getParentCompany());
	//             response = companyRepository.save(companyData);
	//             databaseLogger.log("updateCompany", "/company/saveOrUpdate", company, 200, response, empId);
	//             return response;
	//         } else {
	//             company.setFlagDel("0");
	//             response = companyRepository.save(company);
	//             databaseLogger.log("saveCompany", "/company/saveOrUpdate", company, 200, response, empId);
	//             return response;
	//         }
	//     } catch (Exception e) {
	//     	databaseLogger.log("saveOrUpdate", "/company/saveOrUpdate", company, 500, e.getMessage(), empId);
	//     	throw new CustomException("Error Save Or Update Company");
	//     }
	// }

	// //original
	// // public Company saveOrUpdate(Company company,String empId) throws CustomException {
	// //     try {
	// //         Company companyData = companyRepository.findByCompanyCode(company.getCompanyCode());
	// //         Company response;
	// //         if (companyData != null) {
	// //             companyData.setCompanyName(company.getCompanyName());
	// //             companyData.setCompanyDesc(company.getCompanyDesc());
	// //             companyData.setFlagDel(company.getFlagDel());
	// //             companyData.setParentCompany(company.getParentCompany());
	// //             response = companyRepository.save(companyData);
	// //             databaseLogger.log("updateCompany", "/company/saveOrUpdate", company, 200, response, empId);
	// //             return response;
	// //         } else {
	// //             company.setFlagDel("0");
	// //             response = companyRepository.save(company);
	// //             databaseLogger.log("saveCompany", "/company/saveOrUpdate", company, 200, response, empId);
	// //             return response;
	// //         }
	// //     } catch (Exception e) {
	// //     	databaseLogger.log("saveOrUpdate", "/company/saveOrUpdate", company, 500, e.getMessage(), empId);
	// //     	throw new CustomException("Error Save Or Update Company");
	// //     }
	// // }
	
	   public Company updateFlagDel(Company company,String empId) {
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

		//origin
		// public Company updateFlagDel(Company company,String empId) {
	    //     Company update = companyRepository.findByCompanyCode(company.getCompanyCode());
	    //     if (update != null) {
	    //         update.setFlagDel(company.getFlagDel());
	    //         Company savedCompany = companyRepository.save(update);
	    //         databaseLogger.log("updateFlagDel", "/company/updateFlagDel", company, 200, savedCompany, empId);
	    //         return savedCompany;
	    //     } else {
	    //         RuntimeException e = new RuntimeException("Company not found");
	    //         databaseLogger.log("updateFlagDel", "/company/updateFlagDel", company, 404, e.getMessage(), empId);
	    //         throw e;
	    //     }
	    // }
    
	   @Transactional
	    public void deleteCompany(Integer companyId, String empId) {
	        try {
	            companyRepository.deleteByCompanyId(companyId);
	            databaseLogger.log("deleteCompany", "/company/deleteCompany", companyId, 200, "Deleted successfully", empId);
	        } catch (Exception e) {
	            databaseLogger.log("deleteCompany", "/company/deleteCompany", companyId, 500, e.getMessage(), empId);
	            throw e;
	        }
	    }

		//original
		// @Transactional
	    // public void deleteCompany(String companyCode, String empId) {
	    //     try {
	    //         companyRepository.deleteByCompanyCode(companyCode);
	    //         databaseLogger.log("deleteCompany", "/company/deleteCompany", companyCode, 200, "Deleted successfully", empId);
	    //     } catch (Exception e) {
	    //         databaseLogger.log("deleteCompany", "/company/deleteCompany", companyCode, 500, e.getMessage(), empId);
	    //         throw e;
	    //     }
	    // }


}
