package com.business.cosmy.services;

import java.nio.charset.StandardCharsets;

import org.springframework.stereotype.Service;

import com.google.common.hash.Hashing;

@Service
public class HashingService {

    public String HashStringToSHA256(String originalString){
        String sha256hex = Hashing.sha256()
        .hashString(originalString, StandardCharsets.UTF_8)
        .toString();
        return sha256hex;
    }
}
