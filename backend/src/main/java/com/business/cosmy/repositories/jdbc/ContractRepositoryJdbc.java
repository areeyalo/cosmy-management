package com.business.cosmy.repositories.jdbc;

public interface ContractRepositoryJdbc {

	int findTotalContract(Integer companyId, String contractStart,String contractEnd);
}
