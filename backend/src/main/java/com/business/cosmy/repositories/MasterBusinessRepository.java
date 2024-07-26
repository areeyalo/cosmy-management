package com.business.cosmy.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.MasterBusiness;
import java.util.List;


public interface MasterBusinessRepository extends JpaRepository<MasterBusiness, Integer> {

    List<MasterBusiness> findByFlagDel(Integer flagDel);
}
