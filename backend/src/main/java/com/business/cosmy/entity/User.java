package com.business.cosmy.entity;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class User {
    @NotBlank
    private String username;

    @NotBlank
    private String password;
}
