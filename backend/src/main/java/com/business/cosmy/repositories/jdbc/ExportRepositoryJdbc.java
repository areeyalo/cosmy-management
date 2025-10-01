package com.business.cosmy.repositories.jdbc;
import java.util.List;
import com.business.cosmy.dto.OrderExportExcelDTO;

public interface ExportRepositoryJdbc {
    
    List<OrderExportExcelDTO> fineByOrderNo(String startDate, String endDate,
			String search, int pageNo, int rowsPerPage);

    long countItems(String startDate, String endDate, String search);
}
