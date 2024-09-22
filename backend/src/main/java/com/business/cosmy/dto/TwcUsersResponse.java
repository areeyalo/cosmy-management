package com.business.cosmy.dto;

import java.util.List;

import com.business.cosmy.entity.TwcUsers;

import lombok.Data;

@Data
public class TwcUsersResponse {
    public long total;
    public List<TwcUsers> twcUserDTOs;
}
