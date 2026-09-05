package com.hulkhiretech.payments.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hulkhiretech.payments.pojo.CreateOrderReq;
import com.hulkhiretech.payments.pojo.OrderRes;
import com.hulkhiretech.payments.service.interfaces.OrderService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * REST controller for payment endpoints.
 */
@RestController
@RequestMapping("/v1/paypal/orders")
@Slf4j
@RequiredArgsConstructor
public class OrderController {

    // Constructor injection via Lombok's @RequiredArgsConstructor
    private final OrderService orderService;
    
    private Logger logger = LoggerFactory.getLogger(OrderController.class);

    /**
     * Endpoint exposed at GET /order. Calls paymentService.createOrder() and returns the result.
     * Logs start and end of the method.
     */
    @GetMapping("/test")
    public String test() {
        return "Controller Working";
    }
    @PostMapping
    public ResponseEntity<OrderRes> createOrder(@RequestBody CreateOrderReq createOrderReq) {
    	log.info("******** createOrder endpoint HIT ********");
    	
        log.info("Start createOrderEndpoint createOrderReq: {}", createOrderReq);
        
        logger.info("Calling orderService.createOrder()...");
        
        OrderRes response = orderService.createOrder(createOrderReq);
        
        log.info("End createOrderEndpoint, response={}", response);
        
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/{orderId}/capture")
    public ResponseEntity<OrderRes> captureOrder(@PathVariable String orderId) {
    log.info("Start captureOrderEndpoint for orderId={}", orderId);
    logger.info("Calling orderService.captureOrder() for orderId={}", orderId);

    OrderRes response = orderService.captureOrder(orderId);

    log.info("End captureOrderEndpoint for orderId={}, serviceResponse={}", orderId, response);

    return ResponseEntity.ok(response);
	}

}
