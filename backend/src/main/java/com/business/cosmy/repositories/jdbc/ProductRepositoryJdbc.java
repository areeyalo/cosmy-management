
package com.business.cosmy.repositories.jdbc;

import java.math.BigInteger;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.ColorInactiveDTO;
import com.business.cosmy.dto.ProductColorDTO;
import com.business.cosmy.dto.ProductDTO;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.entity.Product;

public interface ProductRepositoryJdbc {

    Page<ProductDTO> findAll(Pageable pageable, Integer productTypeId, String search);

    List<Product> findAllSortByProductName();

    List<ProductColorDTO> getProductColors(BigInteger productId);

    List<ColorInactiveDTO> getProductColorFlagDel(BigInteger productId);

    int updateBuildingFloorByProductId(String building, String floor, String storage, long productId);

    ResponseDTO processUpdatePriceProductByItemStyle(String mat_sku_6);

}