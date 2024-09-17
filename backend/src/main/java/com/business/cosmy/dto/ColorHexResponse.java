package com.business.cosmy.dto;

import java.util.List;
import lombok.Data;

@Data
public class ColorHexResponse {
    public long total;
    public List<ColorHexDTO> colorHexList;
}
