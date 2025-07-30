package com.business.cosmy.repositories.jdbc;

public interface CalculateDiscountRepositoryJdbc {

	int insertDRateToTemp(String orderNo, String userId);
	
	int insertTotalDiscountToTemp(Integer contractId, String userId);
	
	void deleteTempDRate(String orderNo);
	
	void deleteTempTotalDiscount(Integer contractId);
	
    int testRunCalDiscountRate(Integer contractId, String orderNo, String userId);
    
    int updateCalTotalOrder();
    
    int updateCalDiscountRate(String orderNo);
    
    boolean checkTotalItemAndItemDiscount(Integer contractId);
}
