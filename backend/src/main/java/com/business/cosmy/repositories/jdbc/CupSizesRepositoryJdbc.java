package com.business.cosmy.repositories.jdbc;


import com.business.cosmy.dto.MinMaxPrice;

public interface CupSizesRepositoryJdbc {

    MinMaxPrice findMinMaxPriceByProductId(int productId);
}