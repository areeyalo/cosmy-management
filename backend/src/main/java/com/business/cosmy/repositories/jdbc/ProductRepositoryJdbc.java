
package com.business.cosmy.repositories.jdbc;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.ProductDTO;
import com.business.cosmy.entity.Product;

public interface ProductRepositoryJdbc {

    Page<ProductDTO> findAll(Pageable pageable, String search);

    List<Product> findAllSortByProductName();
}