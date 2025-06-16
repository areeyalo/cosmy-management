package com.business.cosmy.services;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.CartItem;
import com.business.cosmy.dto.CartItemDiscountRate;
import com.business.cosmy.dto.DiscountRateOrder;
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

}
