package com.business.cosmy.entity;

import java.util.Collection;
import java.util.Objects;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.business.cosmy.dto.AuthenUserDTO;
import com.fasterxml.jackson.annotation.JsonIgnore;

import lombok.Data;

@Data
public class UserDetailsImpl implements UserDetails {
  private static final long serialVersionUID = 1L;

    private String empId;

    private String username;

    private String surname;

    private String email;

    @JsonIgnore
    private String password;

    private String memberId;

    private Integer roleId;

    private Collection<? extends GrantedAuthority> authorities;

    public UserDetailsImpl(String empId, String username, String surname, Integer roleId) {
        this.empId = empId;
        this.username = username;
        //this.email = email;
        //this.password = password;
        // this.memberId = memberId;
        this.surname = surname;
        this.roleId = roleId;
    }

    public static UserDetailsImpl build(TwcUsers user) {

        return new UserDetailsImpl(
                user.getEmpId(),
                user.getEmpNameEn(),
                user.getEmpSurnameEn(),
                user.getRoleId());
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o)
            return true;
        if (o == null || getClass() != o.getClass())
            return false;
        UserDetailsImpl user = (UserDetailsImpl) o;
        return Objects.equals(empId, user.empId);
    }


}
