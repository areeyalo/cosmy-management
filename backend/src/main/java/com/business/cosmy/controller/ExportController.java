package com.business.cosmy.controller;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.business.cosmy.dto.OrderExportExcelDTO;
import com.business.cosmy.services.ExportService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/export")
public class ExportController {

    @Autowired
    ExportService exportService;

    @GetMapping("/list")
    public ResponseEntity<Map<String, Object>> getAllOrderNo(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false, defaultValue = "") String search,
            @RequestParam int pageNo,
            @RequestParam int rowsPerPage) {

        Page<OrderExportExcelDTO> page = exportService.getAllOrderExport(startDate, endDate, search, pageNo,
                rowsPerPage);

        Map<String, Object> response = new HashMap<>();
        response.put("data", page.getContent());
        response.put("totalCount", page.getTotalElements());

        return ResponseEntity.ok(response);
    }
}
