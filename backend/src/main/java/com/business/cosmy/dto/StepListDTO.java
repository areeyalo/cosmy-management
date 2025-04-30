package com.business.cosmy.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class StepListDTO {
    private Integer orderId;
    private String user_id;
    private String name;
    private String surname;
    private Integer step_id;
    private LocalDateTime time_stamp;
}
