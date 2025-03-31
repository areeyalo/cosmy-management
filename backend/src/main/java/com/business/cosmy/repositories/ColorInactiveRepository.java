package com.business.cosmy.repositories;

import java.math.BigInteger;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.business.cosmy.entity.ColorInactive;

public interface ColorInactiveRepository extends JpaRepository<ColorInactive, BigInteger> {
    ColorInactive findByProductIdAndColorCode(BigInteger productId, String colorCode);
    List <ColorInactive> findByProductId(BigInteger productId);
    ColorInactive deleteByProductIdAndColorCode(BigInteger productId, String colorCode);
}
