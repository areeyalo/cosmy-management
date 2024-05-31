package com.business.cosmy.services;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.business.cosmy.entity.UserAuthen;
import com.business.cosmy.repositories.AuthenRepository;
import java.util.List;
@Service
public class AuthenService {
    @Autowired
    private AuthenRepository authenRepository;

    public List<UserAuthen> findUserAuthen(String username){
         return authenRepository.findByUsername(username);
    }
}
