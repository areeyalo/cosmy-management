package com.business.cosmy.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.repositories.jdbc.OrderRepositoryJdbc;

@Service
public class ItemSkuService {

    @Autowired
    OrderRepositoryJdbc orderRepositoryJdbc;

    public void callProcessUpdateStockByItemStyle(String productName, String empId) {
        orderRepositoryJdbc.processUpdateStockByItemStyle(productName);
    }
}
