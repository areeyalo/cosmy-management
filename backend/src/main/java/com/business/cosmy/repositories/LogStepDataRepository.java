package com.business.cosmy.repositories;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.LogStepData;

public interface LogStepDataRepository extends JpaRepository<LogStepData, UUID> {

}
