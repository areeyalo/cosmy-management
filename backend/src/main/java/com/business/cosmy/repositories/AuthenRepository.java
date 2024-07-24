package com.business.cosmy.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import com.business.cosmy.entity.UserAuthen;
import java.util.List;

public interface AuthenRepository extends JpaRepository<UserAuthen, Integer> {

    List<UserAuthen> findByUsername(String username);
    
}