package com.business.cosmy.controller;


import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.business.cosmy.dto.OrderDTO;
import com.business.cosmy.dto.OrderProfile;
import com.business.cosmy.dto.OrderResponse;
import com.business.cosmy.dto.ResponseDTO;
import com.business.cosmy.dto.TotalOrderWaitCreateSales;
import com.business.cosmy.dto.salesOrder.SaleOrderPrintPacking.SaleOrderPrintPackingDTO;
import com.business.cosmy.dto.salesOrder.SalesOrderResponse.OrderSAPInfo;
import com.business.cosmy.dto.StatusOrderDetailDTO;
import com.business.cosmy.exception.CustomException;
import com.business.cosmy.services.FunctionService;
import com.business.cosmy.services.OrderService;

import jakarta.servlet.http.HttpServletResponse;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/order")
public class OrderController {

    @Autowired
    OrderService orderService;

    @Autowired
    FunctionService functionService;

    @GetMapping("/list")
    public ResponseEntity<OrderResponse> getAllCustomer(
            @RequestParam(defaultValue = "0") Integer pageNo,
            @RequestParam(defaultValue = "5") Integer pageSize,
            @RequestParam(defaultValue = "orderNo") String sortBy,
            @RequestParam Integer stepId) throws CustomException {
        try {
            Page<OrderDTO> response = orderService.findAll(stepId, pageNo, pageSize, sortBy);
            List<OrderDTO> listOrder = response.getContent();
            OrderResponse result = new OrderResponse();
            result.setTotal(response.getTotalElements());
            result.setOrderList(listOrder);
            return new ResponseEntity<>(result, HttpStatus.OK);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Data: " + e.getMessage());
        }
    }

    @GetMapping("/list/check-stock")
    public ResponseEntity<OrderResponse> findAllCheckStock(
            @RequestParam(defaultValue = "0") Integer pageNo,
            @RequestParam(defaultValue = "5") Integer pageSize,
            @RequestParam(defaultValue = "orderNo") String sortBy,
            @RequestParam Integer stepId,
            @RequestParam List<String> busName) throws CustomException {
        try {
            Page<OrderDTO> response = orderService.findAllCheckStock(busName, stepId, pageNo, pageSize, sortBy);
            List<OrderDTO> listOrder = response.getContent();
            OrderResponse result = new OrderResponse();
            result.setTotal(response.getTotalElements());
            result.setOrderList(listOrder);
            return new ResponseEntity<>(result, HttpStatus.OK);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Data: " + e.getMessage());
        }
    }

    @GetMapping("/list/detail/busName")
    public ResponseEntity<OrderProfile> getByOrderNoAndBusName(@RequestParam String orderNo,
            @RequestParam List<String> busName) throws CustomException {
        try {
            OrderProfile result = orderService.findByOrderNoAndBusName(orderNo, busName, 0);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/list/detail/busName-not-cf")
    public ResponseEntity<OrderProfile> getNotConfirmQtyByOrderNoAndBusName(@RequestParam String orderNo,
            @RequestParam List<String> busName) throws CustomException {
        try {
            OrderProfile result = orderService.findByOrderNoAndBusName(orderNo, busName, 1);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/list/detail")
    public ResponseEntity<OrderProfile> getByOrderNo(@RequestParam String orderNo) throws CustomException {
        try {
            OrderProfile result = orderService.findByOrderNo(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/list/detail/discount/nocal")
    public ResponseEntity<OrderProfile> OrderDetailDiscountRate(@RequestParam String orderNo) throws CustomException {
        try {
            OrderProfile result = orderService.OrderDetailDiscountRate(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/list/detail/discount/temp/cal")
    public ResponseEntity<OrderProfile> OrderDetailCalTempDiscountRate(@RequestParam String orderNo)
            throws CustomException {
        try {
            OrderProfile result = orderService.OrderDetailCalTempDiscountRate(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/list/detail/discount/cal")
    public ResponseEntity<OrderProfile> OrderDetailCalDiscountRate(@RequestParam String orderNo)
            throws CustomException {
        try {
            OrderProfile result = orderService.OrderDetailCalDiscountRate(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/list/detail/discount/sales/cal")
    public ResponseEntity<OrderProfile> SalesOrderDetailCalDiscountRate(@RequestParam String orderNo)
            throws CustomException {
        try {
            OrderProfile result = orderService.SalesOrderDetailCalDiscountRate(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Sales Order Detail: " + e.getMessage());
        }
    }

    @GetMapping("/list/sapinfo")
    public ResponseEntity<List<OrderSAPInfo>> OrderSAPInfomation(@RequestParam String orderNo) throws CustomException {
        try {
            List<OrderSAPInfo> result = orderService.OrderSAPInfomationByOrderNo(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Order Detail: " + e.getMessage());
        }
    }

    @PutMapping("/{orderNo}/delete/total")
    public ResponseEntity<Integer> deleteToTemp(
            @PathVariable String orderNo,
            @RequestParam String createdBy) {
        try {
            int delete = orderService.cancelCalculateDiscountRate(orderNo, createdBy);
            return ResponseEntity.ok(delete);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @PutMapping("/{orderNo}/cal/discount")
    public ResponseEntity<Integer> calculateDiscountRate(
            @PathVariable String orderNo,
            @RequestParam String createdBy) {
        try {
            int insertCount = orderService.calculateDiscountRate(orderNo, createdBy);
            return ResponseEntity.ok(insertCount);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @PutMapping("/{orderNo}/update/cal/discount")
    public ResponseEntity<Integer> updateCalDiscountRate(
            @PathVariable String orderNo,
            @RequestParam String createdBy) {
        try {
            int insertCount = orderService.updateCalDiscountRate(orderNo, createdBy);
            return ResponseEntity.ok(insertCount);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @GetMapping("/printpacking")
    public ResponseEntity<Map<String, Object>> printPackingList(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false, defaultValue = "") String search,
            @RequestParam int pageNo,
            @RequestParam int rowsPerPage) {

        Page<SaleOrderPrintPackingDTO> page = orderService.getOrderPackingList(startDate, endDate, search, pageNo,
                rowsPerPage);

        Map<String, Object> response = new HashMap<>();
        response.put("data", page.getContent());
        response.put("totalCount", page.getTotalElements());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/printpacking/orderno/{orderno}")
    public void exportGenOrderNoEtc(
            HttpServletResponse response,
            @PathVariable String orderno) {
        try {

            response.setContentType("application/pdf");
            String headerKey = "Content-Disposition";
            String headerValue = "attachment; filename=PackingReport_" + orderno + ".pdf";
            response.setHeader(headerKey, headerValue);

            orderService.generateReport(response, orderno);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @GetMapping("/printSummaryReport/orderno/{orderno}")
    public void printSummaryReport(
            HttpServletResponse response,
            @PathVariable String orderno) {
        try {

            response.setContentType("application/pdf");
            String headerKey = "Content-Disposition";
            String headerValue = "attachment; filename=SummaryReport_" + orderno + ".pdf";
            response.setHeader(headerKey, headerValue);

            orderService.generateSummaryReport(response, orderno);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @PutMapping("/check-stock")
    public ResponseEntity<ResponseDTO> checkStock(
            @RequestParam String orderNo,
            @RequestParam List<String> busName,
            @RequestParam String empId) throws CustomException {
        try {
            ResponseDTO result = orderService.checkStock(orderNo, busName, empId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot check stock : " + e.getMessage());
        }
    }

    @GetMapping("/check-stock-order/{orderNo}")
    public ResponseEntity<ResponseDTO> checkStock(@PathVariable String orderNo) throws CustomException {
        try {
            ResponseDTO result = orderService.checkOrderAllCheckStock(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot check stock order : " + e.getMessage());
        }
    }

    @PutMapping("/update-stock/{orderNo}")
    public ResponseEntity<ResponseDTO> updateStockByOrder(@PathVariable String orderNo) throws CustomException {
        try {
            ResponseDTO result = orderService.updateStockByOrder(orderNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot update stock : " + e.getMessage());
        }
    }

    @PutMapping("/update-status-check-stock")
    public ResponseEntity<ResponseDTO> checkStockUpdateByCenter(
            @RequestParam String orderNo,
            @RequestParam String empId) throws CustomException {
        try {
            ResponseDTO result = orderService.checkStockUpdateByCenter(orderNo, empId);
            functionService.assignStockSkuUpdate(orderNo);

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot update status : " + e.getMessage());
        }
    }

    @GetMapping("/countwaitcreate")
    public ResponseEntity<TotalOrderWaitCreateSales> getCountTotalOrderData() throws CustomException {
        try {
            TotalOrderWaitCreateSales result = new TotalOrderWaitCreateSales();
            result = orderService.getCountTotalOrderDataWaitCreateSales();
            return new ResponseEntity<>(result, HttpStatus.OK);
        } catch (Exception e) {
            throw new CustomException("Cannot Get Total Order Data: " + e.getMessage());
        }
    }

    @PutMapping("/check-each-stock")
    public ResponseEntity<ResponseDTO> checkEachStock(
            @RequestParam String orderNo,
            @RequestParam String productName,
            @RequestParam String color,
            @RequestParam List<String> busName,
            @RequestParam String empId)
            throws CustomException {
        try {
            ResponseDTO result = orderService.checkEachStock(orderNo, productName, color, busName, empId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot check stock : " + e.getMessage());
        }
    }

    @GetMapping("/statusOrder/detail")
    public ResponseEntity<List<StatusOrderDetailDTO>> getStatusOrderDetail(
            @RequestParam String orderNo,
            @RequestParam List<String> busName) throws CustomException {
        try {
            List<StatusOrderDetailDTO> result = orderService.getStatusOrderDetail(orderNo, busName);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            throw new CustomException("Cannot get status order detail : " + e.getMessage());
        }
    }

}
