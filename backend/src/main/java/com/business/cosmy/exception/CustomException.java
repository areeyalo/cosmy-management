package com.business.cosmy.exception;

import org.springframework.http.HttpStatus;

public class CustomException extends RuntimeException { 
    private static final long serialVersionUID = 1L;
    private final HttpStatus httpStatus;

    public CustomException(String message) {
        super(message);
        this.httpStatus = HttpStatus.INTERNAL_SERVER_ERROR; 
    }

    public CustomException(String message, HttpStatus status) {
        super(message);
        this.httpStatus = status;
    }

    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
