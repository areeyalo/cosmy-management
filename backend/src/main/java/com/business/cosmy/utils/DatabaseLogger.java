package com.business.cosmy.utils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.UUID;

import javax.sql.DataSource;

@Component
public class DatabaseLogger {
	
	@Autowired
	DataSource dataSource;
	
	@Autowired
	ObjectMapper objectMapper;

	 public void log(String logName, String path, Object request, int status, Object response, String createdBy) {
	        String insertSQL = "INSERT INTO COSMY_ONLINE.dbo.CM_LOGS_DATA " +
	                "(LOG_ID, LOG_NAME, PATH, REQUEST, STATUS, RESPONSE, CREATED_ON, CREATED_BY) " +
	                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

	        try (Connection connection = dataSource.getConnection();
	             PreparedStatement preparedStatement = connection.prepareStatement(insertSQL)) {

	            String logId = UUID.randomUUID().toString().substring(0, 20); // Ensure LOG_ID fits the nvarchar(20) column
	            logName = truncateString(logName, 100); // Truncate LOG_NAME to fit nvarchar(100)
	            path = truncateString(path, 500); // Truncate PATH to fit nvarchar(500)
	            createdBy = truncateString(createdBy, 20); // Truncate CREATED_BY to fit nvarchar(20)

	            String requestJson = convertObjectToJson(request);
	            String responseJson = convertObjectToJson(response);

	            preparedStatement.setString(1, logId);
	            preparedStatement.setString(2, logName);
	            preparedStatement.setString(3, path);
	            preparedStatement.setString(4, requestJson);
	            preparedStatement.setInt(5, status);
	            preparedStatement.setString(6, responseJson);
	            preparedStatement.setTimestamp(7, new Timestamp(System.currentTimeMillis()));
	            preparedStatement.setString(8, createdBy);

	            preparedStatement.executeUpdate();
	        } catch (SQLException e) {
	            e.printStackTrace();
	            // Handle exception - you might want to log this to a file or monitoring system
	        }
	    }

	    private String truncateString(String str, int maxLength) {
	        if (str != null && str.length() > maxLength) {
	            return str.substring(0, maxLength);
	        }
	        return str;
	    }

	    private String convertObjectToJson(Object object) {
	        try {
	            return objectMapper.writeValueAsString(object);
	        } catch (JsonProcessingException e) {
	            e.printStackTrace();
	            // Handle the error as needed - you might want to log this error
	            return "{}"; // Return empty JSON object in case of error
	        }
	    }
	}