package com.business.cosmy.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.PageResponse;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.PageService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/page")
public class PageController {

	@Autowired
	private PageService pageSerivce;
	
    @GetMapping("/list/role/{roleName}")
    public ResponseEntity<List<PageResponse>> getPageByRoleName(@PathVariable String roleName) throws CustomException {
        try {
            List<PageResponse> result = pageSerivce.findPageByRoleName(roleName);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Company Data: " + e.getMessage());
        }
    }
}
