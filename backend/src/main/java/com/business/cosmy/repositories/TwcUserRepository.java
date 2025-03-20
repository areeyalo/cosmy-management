package com.business.cosmy.repositories;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.business.cosmy.entity.TwcUsers;

public interface TwcUserRepository extends JpaRepository<TwcUsers, Integer> {

    List<TwcUsers> findByEmpIdAndFlagDel(String empId, Integer flagDel);

    List<TwcUsers> findAll();

    @Modifying
    @Query("update TwcUsers u set u.flagDel = :flagDel where u.userId = :userId")
    void updateFlagDel(@Param(value = "flagDel") Integer flagDel, @Param(value = "userId") Integer userId);

    @Modifying
    @Query("update TwcUsers u set u.roleId = :roleId, u.updatedOn = :updatedOn , u.updatedBy = :updatedBy where u.userId = :userId")
    void updateTwcUserData(@Param(value = "roleId") Integer roleId, @Param(value = "updatedOn") LocalDateTime updatedOn,
            @Param(value = "updatedBy") String updatedBy, @Param(value = "userId") Integer userId);

    Optional<TwcUsers> findByEmpId(String empId);
    

    //Page<TwcUsers> findAll(Pageable pageable, String search);
    // @Modifying
    // @Query("delete TwcUsers u where u.userId = :userId")
    // void deleteUser(@Param(value = "userId") Integer userId);

}
