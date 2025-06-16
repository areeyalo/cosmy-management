package com.business.cosmy.repositories.jdbc;

import java.util.List;

import org.springframework.data.domain.Pageable;
import com.business.cosmy.dto.TrackStatusResponse;
import com.business.cosmy.dto.StepIdGroupDTO;

public interface TrackStatusRepositoryJdbc {
	
    TrackStatusResponse findByCustomerId(Pageable pageable, String search, String startDate, String endDate, Integer filterId_group);

    List<StepIdGroupDTO> getStepIdGroup();
}

