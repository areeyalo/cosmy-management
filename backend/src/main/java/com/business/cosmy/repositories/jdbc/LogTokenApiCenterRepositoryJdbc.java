package com.business.cosmy.repositories.jdbc;

import java.io.IOException;
import java.security.KeyManagementException;
import java.security.NoSuchAlgorithmException;

public interface LogTokenApiCenterRepositoryJdbc {

       String findActiveToken(String search);

       String getNewToken() throws IOException, NoSuchAlgorithmException, KeyManagementException;
}
