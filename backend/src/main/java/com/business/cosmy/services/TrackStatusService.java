package com.business.cosmy.services;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.util.ResourceUtils;

import com.business.cosmy.dto.CartItem;
import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.DiscountRateOrder;
import com.business.cosmy.dto.OrderNoPrintQuotationReportDTO;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.Product;
import com.business.cosmy.dto.ProductDetail;
import com.business.cosmy.dto.StepIdGroupDTO;
import com.business.cosmy.dto.StockItem;
import com.business.cosmy.dto.TrackStatusDTO;
import com.business.cosmy.dto.TrackStatusResponse;
import com.business.cosmy.repositories.CompanyRepository;
import com.business.cosmy.repositories.OrderDetailRepository;
import com.business.cosmy.repositories.OrderHeadRepository;
import com.business.cosmy.repositories.ShippingAddressRepository;
import com.business.cosmy.repositories.jdbc.OrderRepositoryJdbc;

import com.business.cosmy.repositories.jdbc.TrackStatusRepositoryJdbc;
import com.business.cosmy.utils.DatabaseLogger;

import jakarta.servlet.http.HttpServletResponse;
import net.sf.jasperreports.engine.JREmptyDataSource;
import net.sf.jasperreports.engine.JRException;
import net.sf.jasperreports.engine.JRParameter;
import net.sf.jasperreports.engine.JasperCompileManager;
import net.sf.jasperreports.engine.JasperFillManager;
import net.sf.jasperreports.engine.JasperPrint;
import net.sf.jasperreports.engine.JasperReport;
import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;
import net.sf.jasperreports.engine.export.JRPdfExporter;
import net.sf.jasperreports.export.SimpleExporterInput;
import net.sf.jasperreports.export.SimpleOutputStreamExporterOutput;

@Service

public class TrackStatusService {

	// @Autowired
	// TrackStatusRepository trackStatusRepository;
	@Autowired
	OrderHeadRepository orderHeadRepository;

	@Autowired
	OrderDetailRepository orderDetailRepository;

	@Autowired
	OrderRepositoryJdbc orderRepositoryJdbc;

	@Autowired
	TrackStatusRepositoryJdbc trackStatusRepositoryJdbc;

	@Autowired
	CompanyRepository companyRepository;

	@Autowired
	ShippingAddressRepository shippingAddressRepository;

	@Autowired
	DatabaseLogger databaseLogger;

	public TrackStatusResponse findByCustomerId(Integer pageNo, Integer pageSize, String sortBy, String search,
			String startDate, String endDate, Integer filterId_group) {
		// Sort sort = Sort.by(Sort.Direction.ASC, "orderNo");
		Sort sort;
		if (sortBy == null || sortBy.isEmpty()) {
			sort = Sort.by(Sort.Order.desc("orderDate")).and(Sort.by(Sort.Order.asc("stepId_group")));
		} else {
			List<Sort.Order> orders = Arrays.stream(sortBy.split(","))
					.map(field -> {
						switch (field.trim()) {
							case "orderDate":
								return Sort.Order.desc("orderDate");
							case "stepId_group":
								return Sort.Order.asc("stepId_group");
							default:
								throw new IllegalArgumentException("Invalid sort field: " + field);
						}
					})
					.collect(Collectors.toList());

			sort = Sort.by(orders);
		}
		Pageable paging = PageRequest.of(pageNo, pageSize, sort);
		TrackStatusResponse result = trackStatusRepositoryJdbc.findByCustomerId(paging, search, startDate, endDate,
				filterId_group);
		Page<TrackStatusDTO> pagingTrackList = new PageImpl<>(result.getTrackStatusList(), paging, result.getTotal());

		List<TrackStatusDTO> listTrackStatus = pagingTrackList.getContent();

		TrackStatusResponse result2 = new TrackStatusResponse();
		result2.setTrackStatusList(listTrackStatus);
		result2.total = result.getTotal();
		// System.out.println("Service result: " + result.getContent());
		return result;
	}

	public List<StepIdGroupDTO> getStepIdGroup() {
		return trackStatusRepositoryJdbc.getStepIdGroup();
	}

	public void generateQuotationReport(HttpServletResponse response, String orderno) throws JRException, IOException {
		try {

			List<OrderNoPrintQuotationReportDTO> subReportData2 = trackStatusRepositoryJdbc
					.PrintQuotationNoItemsReportByOrderNo(orderno);

			JasperPrint printDetail2 = null;
			int pageCountDetail2 = 0;

			if (subReportData2 != null && !subReportData2.isEmpty()) {
				File subReportFile2 = ResourceUtils.getFile("classpath:QuotationDetailReport2.jrxml");
				JasperReport report2 = JasperCompileManager.compileReport(subReportFile2.getAbsolutePath());
				JRBeanCollectionDataSource dataSource2 = new JRBeanCollectionDataSource(subReportData2);

				printDetail2 = JasperFillManager.fillReport(report2, new HashMap<>(), dataSource2);
				pageCountDetail2 = printDetail2.getPages().size();
			}

			List<OrderNoPrintQuotationReportDTO> subReportData1 = trackStatusRepositoryJdbc
					.PrintQuotationReportByOrderNo(orderno);

			JasperPrint printDetail1 = null;
			int pageCountDetail1 = 0;

			if (subReportData1 != null && !subReportData1.isEmpty()) {
				File subReportFile1 = ResourceUtils.getFile("classpath:QuotationDetailReport.jrxml");
				JasperReport report1 = JasperCompileManager.compileReport(subReportFile1.getAbsolutePath());
				JRBeanCollectionDataSource dataSource1 = new JRBeanCollectionDataSource(subReportData1);

				Map<String, Object> paramsDetail1 = new HashMap<>();
				paramsDetail1.put("TotalPagesOfNextReport", pageCountDetail2);

				printDetail1 = JasperFillManager.fillReport(report1, paramsDetail1, dataSource1);
				pageCountDetail1 = printDetail1.getPages().size();
			}

			List<OrderNoPrintQuotationReportDTO> mainReportData = trackStatusRepositoryJdbc
					.PrintQuotationPageReportByOrderNo(orderno);

			File mainReportFile = ResourceUtils.getFile("classpath:MainQuotationReport.jrxml");
			JasperReport mainReport = JasperCompileManager.compileReport(mainReportFile.getAbsolutePath());
			JRBeanCollectionDataSource mainDataSource = new JRBeanCollectionDataSource(mainReportData);

			JasperPrint printMain = JasperFillManager.fillReport(mainReport, new HashMap<>(), mainDataSource);

			if (printDetail2 != null) {
				Map<String, Object> paramsDetail2 = new HashMap<>();

				paramsDetail2.put("StartPageNumber", (printDetail1 != null ? pageCountDetail1 : 0) + 1);

				File subReportFile2 = ResourceUtils.getFile("classpath:QuotationDetailReport2.jrxml");
				JasperReport report2 = JasperCompileManager.compileReport(subReportFile2.getAbsolutePath());
				JRBeanCollectionDataSource dataSource2 = new JRBeanCollectionDataSource(subReportData2);

				printDetail2 = JasperFillManager.fillReport(report2, paramsDetail2, dataSource2);
			}

			List<JasperPrint> allReports = new ArrayList<>();
			allReports.add(printMain);

			if (printDetail1 != null) {
				allReports.add(printDetail1);
			}

			if (printDetail2 != null) {
				allReports.add(printDetail2);
			}

			JRPdfExporter exporter = new JRPdfExporter();
			exporter.setExporterInput(SimpleExporterInput.getInstance(allReports));
			exporter.setExporterOutput(new SimpleOutputStreamExporterOutput(response.getOutputStream()));
			exporter.exportReport();

		} catch (IOException | JRException e) {
			e.printStackTrace();
			throw e;
		}
	}

	public void generateQuotationReportNoItem(HttpServletResponse response, String orderno)
			throws JRException, IOException {
		try {

			File mainReportFile = ResourceUtils.getFile("classpath:MainQuotationNoItemReport.jrxml");
			JasperReport mainReport = JasperCompileManager.compileReport(mainReportFile.getAbsolutePath());

			JasperPrint printMain = JasperFillManager.fillReport(mainReport, new HashMap<>(), new JREmptyDataSource());

			List<OrderNoPrintQuotationReportDTO> subReportData2 = trackStatusRepositoryJdbc
					.PrintQuotationNoItemsReportByOrderNo(orderno);

			JasperPrint printDetail2 = null;
			if (subReportData2 != null && !subReportData2.isEmpty()) {
				Map<String, Object> paramsDetail2 = new HashMap<>();
				paramsDetail2.put(JRParameter.IS_IGNORE_PAGINATION, false);
				paramsDetail2.put("StartPageNumber", 1);

				File subReportFile2 = ResourceUtils.getFile("classpath:QuotationDetailReport2.jrxml");
				JasperReport report2 = JasperCompileManager.compileReport(subReportFile2.getAbsolutePath());
				JRBeanCollectionDataSource dataSource2 = new JRBeanCollectionDataSource(subReportData2);

				printDetail2 = JasperFillManager.fillReport(report2, paramsDetail2, dataSource2);
			}

			List<JasperPrint> allReports = new ArrayList<>();
			allReports.add(printMain);
			if (printDetail2 != null) {
				allReports.add(printDetail2);
			}

			response.setContentType("application/pdf");
			JRPdfExporter exporter = new JRPdfExporter();
			exporter.setExporterInput(SimpleExporterInput.getInstance(allReports));
			exporter.setExporterOutput(new SimpleOutputStreamExporterOutput(response.getOutputStream()));
			exporter.exportReport();

		} catch (IOException | JRException e) {
			e.printStackTrace();
			throw e;
		}
	}

}
