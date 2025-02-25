package com.business.cosmy.repositories.jdbc;

public interface ContractRepositoryJdbc {

	int findTotalContract(String companyCode, String contractStart,String contractEnd);
}
