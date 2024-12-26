
package com.business.cosmy.repositories.jdbc;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.business.cosmy.dto.ProductImageDTO;

public interface ProductImageRepositoryJdbc {

    Page<ProductImageDTO> findAll(Pageable pageable, String search);

    ProductImageDTO findByProductId(Integer ProductId);

    List<ProductImageDTO> findListNoHeadByProductId(Long ProductId);

    ProductImageDTO findImageHeadByProductId(Integer productId);

    int findMaxImageNoByProductIdColorCode(Integer productId, String colorCode);

}