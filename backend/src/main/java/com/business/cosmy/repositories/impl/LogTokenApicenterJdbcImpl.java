package com.business.cosmy.repositories.impl;

import java.text.DateFormat;
import java.text.SimpleDateFormat;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.business.cosmy.entity.LogTokenApicenter;
import com.business.cosmy.repositories.jdbc.LogTokenApicenterJdbc;

import jakarta.transaction.Transactional;

@Transactional
@Repository
public class LogTokenApicenterJdbcImpl implements LogTokenApicenterJdbc {

    @Autowired
    private final JdbcTemplate jdbcTemplate;

    @Value("${token.basehost}")
    private String BASE_HOST;

    @Autowired
    public LogTokenApicenterJdbcImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public LogTokenApicenter findActiveAccessToken() {
        String sSql = "SELECT TOP 1 * FROM [CM_LOG_TOKEN] "
                + "WHERE GETDATE() < EXPIRES AND USERNAME= 'cosmy' AND [HOST]= '" + BASE_HOST
                + "' ORDER BY TIME_STAMP DESC";

        LogTokenApicenter token = new LogTokenApicenter();

        try {
            token = jdbcTemplate.queryForObject(sSql, new BeanPropertyRowMapper<>(LogTokenApicenter.class),
                    new Object[] {
                    });
        } catch (DataAccessException e) {
            System.out.println(e);
        }

        return token;
    }

    @Override
    public void SaveAccessToken(JSONObject json) {

        try {
            if (json != null) {
                String access_token = json.getString("access_token");
                String token_type = json.getString("token_type");
                int expires_in = json.getInt("expires_in");
                String refresh_token = json.getString("refresh_token");
                String client_id = json.getString("as:client_id");
                String userName = json.getString("userName");
                String issued = json.getString(".issued");
                String expires = json.getString(".expires");
                String host = BASE_HOST;

                SimpleDateFormat sdf = new SimpleDateFormat("E, dd MMM yyyy HH:mm:ss z");
                DateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd hh:mm:ss");

                String issuedDate = dateFormat.format(sdf.parse(issued));
                String expiresDate = dateFormat.format(sdf.parse(expires));

                String sql = "INSERT INTO [dbo].[CM_LOG_TOKEN]"
                        + "([USERNAME]"
                        + ",[ACCESS_TOKEN]"
                        + ",[TOKEN_TYPE]"
                        + ",[EXPIRES_IN]"
                        + ",[REFRESH_TOKEN]"
                        + ",[CLIENT_ID]"
                        + ",[HOST]"
                        + ",[ISSUED]"
                        + ",[EXPIRES]"
                        + ",[TIME_STAMP])"
                        + "VALUES"
                        + "(?"
                        + ",?"
                        + ",?"
                        + ",?"
                        + ",?"
                        + ",?"
                        + ",?"
                        + ",?"
                        + ",?"
                        + ",GETDATE())";

                int rtn = jdbcTemplate.update(sql, userName, access_token, token_type, expires_in, refresh_token,
                        client_id, host, issuedDate, expiresDate);
            }
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

}
