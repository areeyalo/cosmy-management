package com.business.cosmy.services;


import java.net.Authenticator;
import java.net.PasswordAuthentication;

/**
 *
 * @author admin
 */
public class CustomSAPAuthenticatorPRD extends Authenticator {

    private String userAuthen;
    private String passAuthen;

    public CustomSAPAuthenticatorPRD(String userAuthen, String passAuthen) {
        this.userAuthen = userAuthen;
        this.passAuthen = passAuthen;
    }

    @Override
    protected PasswordAuthentication getPasswordAuthentication() {
        return new PasswordAuthentication(userAuthen, passAuthen.toCharArray());
    }

}
