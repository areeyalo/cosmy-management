package com.business.cosmy.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import com.business.cosmy.repositories.jdbc.ExportRepositoryJdbc;
import com.business.cosmy.dto.OrderExportExcelDTO;

@Service
public class ExportService {

    @Autowired
	ExportRepositoryJdbc exportRepositoryJdbc;
    
    public Page<OrderExportExcelDTO> getAllOrderExport(String startDate, String endDate, String search,
			int pageNo, int rowsPerPage) {
		List<OrderExportExcelDTO> items = exportRepositoryJdbc.fineByOrderNo(startDate,
				endDate, search, pageNo, rowsPerPage);
		long totalCount = exportRepositoryJdbc.countItems(startDate, endDate, search);

		Pageable pageable = PageRequest.of(pageNo, rowsPerPage);

		return new PageImpl<>(items, pageable, totalCount);

		
	}
}
