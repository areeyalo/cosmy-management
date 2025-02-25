
package com.business.cosmy.repositories.jdbc;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.ProductDTO;

public interface ProductRepositoryJdbc {

    Page<ProductDTO> findAll(Pageable pageable, String search);

    ProductDTO findByProductId(Integer ProductId);

    ProductDTO findByProductName(String ProductName);
}