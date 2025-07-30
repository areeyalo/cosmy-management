
package com.business.cosmy.repositories.jdbc;

import java.util.List;

import com.business.cosmy.entity.SapSalesOrderH;

import jakarta.transaction.Transactional;

public interface SapSalesOrderRepositoryJdbc {

    @Transactional
    int updateDeliveryBilling(String orderNo, String sales, String delivery, String billing);

    SapSalesOrderH findSalesDataByRefIdAndDiscountRate(String RefId, Integer discountRate);
    
    List<SapSalesOrderH> findOrderDataForGetDocFlow(String orderNo);

    int checkSalesDataExist(String orderNo, String refId, String salesNo);
}