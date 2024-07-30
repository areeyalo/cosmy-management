package com.business.cosmy.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.DiscountRate;
import com.business.cosmy.repositories.DiscountRepository;

@Service
public class DiscountService {

    @Autowired
    DiscountRepository discountRepository;

    public List<DiscountRate> findAllByActive(Integer active){
        return discountRepository.findAllByActive(active);
    }

}
