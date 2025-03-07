package com.business.cosmy.repositories.jdbc;

import java.util.List;

import com.business.cosmy.dto.BusColorsResponse;

public interface BusColorsRepositoryJdbc {

    List<BusColorsResponse> findAllBusColorByBusId(int busId);

}