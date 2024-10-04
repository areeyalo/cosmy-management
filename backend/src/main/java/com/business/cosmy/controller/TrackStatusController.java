//อันเก่า
// package com.business.cosmy.controller;

// import java.util.List;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.data.domain.Page;
// import org.springframework.http.HttpStatus;
// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.CrossOrigin;
// import org.springframework.web.bind.annotation.DeleteMapping;
// import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.PutMapping;
// import org.springframework.web.bind.annotation.RequestBody;
// import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.RequestParam;
// import org.springframework.web.bind.annotation.RestController;

// import com.business.cosmy.dto.ColorHexDTO;
// import com.business.cosmy.dto.TrackStatusDTO;

// import com.business.cosmy.dto.ColorHexResponse;

// import com.business.cosmy.entity.ColorHex;

// import com.business.cosmy.exception.CustomException;
// import com.business.cosmy.services.ColorHexService;


// @RestController
// @CrossOrigin(origins = "*", allowedHeaders = "*")
// @RequestMapping("/api/trackstatus")
// public class TrackStatusController {
    
// }

package com.business.cosmy.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.TrackStatusDTO;
import com.business.cosmy.services.TrackStatusService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/trackstatus")
public class TrackStatusController {

    @Autowired
    private TrackStatusService trackStatusService;

    // Endpoint to fetch track status by customer ID
    @GetMapping
public ResponseEntity<?> getTrackStatus(
        @RequestParam(name = "page", defaultValue = "0") int page,
        @RequestParam(name = "size", defaultValue = "10") int size,
        @RequestParam(name = "search", defaultValue = "") String search,
        @RequestParam(name = "customerId") Integer customerId,
        @RequestParam(name = "companyCode", defaultValue = "") String companyCode) {

    try {
        Pageable pageable = PageRequest.of(page, size);
        Page<TrackStatusDTO> trackStatusPage = trackStatusService.findByCustomerId(pageable, search, customerId, companyCode);
        return new ResponseEntity<>(trackStatusPage, HttpStatus.OK);
    } catch (Exception e) {
        return new ResponseEntity<>("Error fetching track status: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
}
