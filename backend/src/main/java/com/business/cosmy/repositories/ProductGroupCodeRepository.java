package com.business.cosmy.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.ProductGroupCode;
import java.util.List;

public interface ProductGroupCodeRepository extends JpaRepository<ProductGroupCode, Integer> {

    ProductGroupCode findByProdgrpCode(String prodgrpCode);

    List<ProductGroupCode> findByBusName(String busName);

}
