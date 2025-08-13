package com.business.cosmy.repositories.jdbc;

import java.util.List;
import com.business.cosmy.entity.ProductType;

public interface ProductTypeRepositoryJdbc {

    List<ProductType> findAllActive();

}