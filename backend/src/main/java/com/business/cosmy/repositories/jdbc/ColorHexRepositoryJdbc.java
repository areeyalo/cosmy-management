
package com.business.cosmy.repositories.jdbc;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.ColorHexDTO;

public interface ColorHexRepositoryJdbc {

    Page<ColorHexDTO> findAll(Pageable pageable, String search);

    ColorHexDTO findByColorId(Integer colorId);

    ColorHexDTO findByColorCodeHex(String colorCodeHex);
}