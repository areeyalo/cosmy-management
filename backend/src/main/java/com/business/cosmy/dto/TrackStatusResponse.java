package com.business.cosmy.dto;

import java.util.List;

import lombok.Data;

@Data
public class TrackStatusResponse {

    public long total;
    public List<TrackStatusDTO> trackStatusList;
    
}
