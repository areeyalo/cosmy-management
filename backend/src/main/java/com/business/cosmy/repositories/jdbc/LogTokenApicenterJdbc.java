package com.business.cosmy.repositories.jdbc;

import org.json.JSONObject;

import com.business.cosmy.entity.LogTokenApicenter;

public interface LogTokenApicenterJdbc {

    public LogTokenApicenter findActiveAccessToken();

    public void SaveAccessToken(JSONObject objToken) throws Exception;
}