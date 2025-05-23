
package com.business.cosmy.repositories.jdbc;

import com.business.cosmy.entity.SapSalesOrderH;

import jakarta.transaction.Transactional;

public interface SapSalesOrderRepositoryJdbc {

    @Transactional
    int updateDeliveryBilling(String orderNo, String sales, String delivery, String billing);

    SapSalesOrderH findSalesDataByOrderNoAndDiscountRate(String orderNo, Integer discountRate);
}