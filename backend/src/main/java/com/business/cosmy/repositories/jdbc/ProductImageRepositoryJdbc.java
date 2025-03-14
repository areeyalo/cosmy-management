
package com.business.cosmy.repositories.jdbc;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.business.cosmy.dto.ProductImageDTO;
import com.business.cosmy.entity.ProductImage;

public interface ProductImageRepositoryJdbc {

    Page<ProductImageDTO> findAll(Pageable pageable, String search);

    ProductImageDTO findByProductId(Long ProductId);

    List<ProductImageDTO> findListNoHeadByProductId(Long ProductId);

    ProductImageDTO findImageHeadDTOByProductId(Long productId);

    ProductImage findImageHeadByProductId(Long productId);

    int findMaxImageNoByProductId(Long productId);

    int updateImageHead(Integer imageHead, Long imageId, String empId);

    int deleteProductImageByProductId(Long productId);
}