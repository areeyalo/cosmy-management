
package com.business.cosmy.repositories.jdbc;

public interface ProductGroupCodeRepositoryJdbc {

    int updateProductCodeByBusiness(String busName, Integer productTypeId, String whereProductCode);

    int clearProductCodeByBusiness(String busName);
}