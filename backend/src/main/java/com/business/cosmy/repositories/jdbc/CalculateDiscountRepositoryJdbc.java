package com.business.cosmy.repositories.jdbc;

import com.business.cosmy.dto.ContractResponse;
import com.business.cosmy.dto.ProductTypeResponse;

public interface CalculateDiscountRepositoryJdbc {

	int insertDRateToTemp(String orderNo, String userId);
	
	int insertTotalDiscountToTemp(Integer contractId, String userId);
	
	void deleteTempDRate(String orderNo);
	
	void deleteTempTotalDiscount(Integer contractId);
	
    int testRunCalDiscountRate(Integer contractId, String orderNo, String userId);
    
    int updateCalTotalOrder();
    
    int updateCalDiscountRate(String orderNo);
    
    boolean checkTotalItemAndItemDiscount(Integer contractId);
    
    int testRunCalDiscountRateNotype(Integer contractId, String orderNo, String userId);
    
    ProductTypeResponse checkTypeProduct(String orderNo);
    
    ContractResponse findTotalDiscount(Integer contractId);
}
