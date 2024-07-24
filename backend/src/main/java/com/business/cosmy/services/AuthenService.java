package com.business.cosmy.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.UserAuthen;
import com.business.cosmy.repositories.AuthenRepository;

@Service
public class AuthenService {

    @Autowired AuthenRepository authenRepository;

    List<UserAuthen> findByUsername(String username){
        return authenRepository.findByUsername(username);
    }

}
