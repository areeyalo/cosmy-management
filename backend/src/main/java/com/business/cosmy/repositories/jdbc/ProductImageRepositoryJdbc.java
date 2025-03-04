
package com.business.cosmy.repositories.jdbc;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.business.cosmy.dto.ProductImageDTO;
import com.business.cosmy.entity.ProductImage;

public interface ProductImageRepositoryJdbc {

    Page<ProductImageDTO> findAll(Pageable pageable, String search);

    ProductImageDTO findByProductId(Integer ProductId);

    List<ProductImageDTO> findListNoHeadByProductIdColorCode(Long ProductId, String colorCode);

    ProductImageDTO findImageHeadByProductId(Integer productId);

    ProductImage findImageHeadByProductIdColorCode(Integer productId, String colorCode);

    int findMaxImageNoByProductIdColorCode(Integer productId, String colorCode);

    int updateImageHead(Integer imageHead, Long imageId, String empId);

    int deleteProductImageByProductIdColorCode(Integer productId, String colorCode);
}