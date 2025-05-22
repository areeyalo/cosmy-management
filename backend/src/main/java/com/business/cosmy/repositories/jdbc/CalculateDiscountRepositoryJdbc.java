package com.business.cosmy.repositories.jdbc;

public interface CalculateDiscountRepositoryJdbc {

	int insertDRateToTemp(String orderNo, String userId);
	
	int insertTotalDiscountToTemp(Integer contractId, String userId);
	
	int insertDiscountToTemp(Integer contractId, String userId);
	
	void deleteTempDRate(String orderNo, String userId);
	
	void deleteTempTotalDiscount(Integer contractId, String userId);
	
	void deleteTempDiscount(Integer contractId, String userId);
	
    int testRunCalDiscountRate(Integer contractId, String orderNo, String userId);
    
    int updateCalTotalOrder();
    
    int updateCalDiscountRate(String orderNo);
    
    boolean checkTotalItemAndItemDiscount(Integer contractId);
}
