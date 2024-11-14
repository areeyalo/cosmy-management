package com.business.cosmy.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
//import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
//import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.TrackStatusDTO;

// import com.business.cosmy.entity.ColorHex;
// import com.business.cosmy.exception.CustomException;

//import com.business.cosmy.repositories.TrackStatusRepository;
import com.business.cosmy.repositories.jdbc.TrackStatusRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

//import jakarta.transaction.Transactional;

@Service

public class TrackStatusService {

    // @Autowired
    // TrackStatusRepository trackStatusRepository;
	

	@Autowired
    TrackStatusRepositoryJdbc trackStatusRepositoryJdbc;


	@Autowired
	DatabaseLogger databaseLogger;

	public Page<TrackStatusDTO> findByCustomerId(Pageable pageable, String search, Integer cust_id, String companyCode) {
		// Sort sort = Sort.by(Sort.Direction.ASC, "colorId");
		// Pageable paging = PageRequest.of(pageNo, pageSize, sort);
		return trackStatusRepositoryJdbc.findByCustomerId(pageable, search, cust_id, companyCode);
	} 
    
}
