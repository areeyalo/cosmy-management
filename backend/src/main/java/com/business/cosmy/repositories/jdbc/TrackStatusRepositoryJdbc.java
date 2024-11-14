package com.business.cosmy.repositories.jdbc;


import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.TrackStatusDTO;

public interface TrackStatusRepositoryJdbc {
    Page<TrackStatusDTO> findByCustomerId(Pageable pageable, String search, Integer customerId, String companyCode);
}

