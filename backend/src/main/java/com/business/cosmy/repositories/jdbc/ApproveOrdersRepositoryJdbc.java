package com.business.cosmy.repositories.jdbc;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.business.cosmy.dto.ApproveOrdersDTO;
import com.business.cosmy.dto.StepIdGroupDTO;

public interface ApproveOrdersRepositoryJdbc {
Page<ApproveOrdersDTO> findByCustomerId(Pageable pageable, String search, String startDate, String endDate, Integer filterId_group);
List<StepIdGroupDTO> getStepIdGroup();
    
} 
