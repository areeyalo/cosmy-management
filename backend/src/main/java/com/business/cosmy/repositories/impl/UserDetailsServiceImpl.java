package com.business.cosmy.repositories.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.business.cosmy.dto.AuthenUserDTO;
import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.entity.UserAuthen;
import com.business.cosmy.entity.UserDetailsImpl;
import com.business.cosmy.repositories.AuthenRepository;
import com.business.cosmy.repositories.TwcUserRepository;

import jakarta.transaction.Transactional;

@Service
public class UserDetailsServiceImpl implements UserDetailsService{

    @Autowired
    TwcUserRepository twcUserRepository;

     @Override
    @Transactional
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        TwcUsers user = twcUserRepository.findByEmpId(username)
                .orElseThrow(() -> new UsernameNotFoundException("User Not Found with username : " + username));

        return UserDetailsImpl.build(user);
    }



}
