package com.hulkhiretech.payments.service.impl;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.hulkhiretech.payments.http.HttpRequest;
import com.hulkhiretech.payments.http.HttpServiceEngine;
import com.hulkhiretech.payments.paypal.createorder.response.Link;
import com.hulkhiretech.payments.paypal.createorder.response.PPOrderResponse;
import com.hulkhiretech.payments.pojo.CreateOrderReq;
import com.hulkhiretech.payments.pojo.OrderRes;
import com.hulkhiretech.payments.service.TokenService;
import com.hulkhiretech.payments.service.helper.CaptureOrderHelper;
import com.hulkhiretech.payments.service.helper.CreateOrderHelper;
import com.hulkhiretech.payments.service.interfaces.OrderService;
import com.hulkhiretech.payments.util.JsonUtil;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Implementation of PaymentService.
 * Annotated with @Service and uses Lombok @Slf4j.
 * No methods implemented per request.
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

	private final TokenService tokenService;

	private final CreateOrderHelper createOrderHelper;

	private final HttpServiceEngine httpServiceEngine;

	private final JsonUtil jsonUtil;

	private final CaptureOrderHelper captureOrderHelper;

	@Override
	public OrderRes createOrder(CreateOrderReq createOrderReq) {
		log.info("Creating order... createOrderReq: {}", createOrderReq);

	
		String accessToken = tokenService.getAccessToken();
		log.info("Received access token: {}", accessToken);

		HttpRequest httpRequest = createOrderHelper.prepareCreateOrderRequest(
				createOrderReq, accessToken);

		ResponseEntity<String> httpResponse = httpServiceEngine.makeHttpCall(httpRequest);
		log.info("HttpServiceEngine response={}", httpResponse);

		PPOrderResponse responseObj = createOrderHelper.processHttpResponse(httpResponse);
		log.info("Parsed PPOrderResponse: {}", responseObj);

		OrderRes orderRes = new OrderRes();
		orderRes.setOrderId(responseObj.getId());
		orderRes.setPayPalStatus(responseObj.getStatus());
		
		//Use java streams to find read PPOrderResponse List<Link> links and where rel="payer-action", return that "Href" field 
		
		List<Link> links = responseObj.getLinks();
		String payerActionLink = links.stream()
				.filter(link -> "payer-action".equals(link.getRel()))
				.map(Link::getHref)
				.findFirst()
				.orElse(null);

		orderRes.setRedirectURl(payerActionLink);
		log.info("Prepared OrderRes: {}", orderRes);

		return orderRes;
	}

	@Override
	public OrderRes captureOrder(String orderId) {
		log.info("Starting captureOrder for orderId={}", orderId);

		String accessToken = tokenService.getAccessToken();
		log.info("Received access token: {}", accessToken != null ? "[PROVIDED]" : "[NULL]");

		HttpRequest httpRequest = captureOrderHelper.prepareCaptureRequest(orderId, accessToken);
		ResponseEntity<String> httpResponse = httpServiceEngine.makeHttpCall(httpRequest);
		log.info("HttpServiceEngine response={}", httpResponse);

		// Process response into PPOrderResponse and return serialized JSON string to keep API unchanged
		PPOrderResponse responseObj = captureOrderHelper.processCaptureResponse(httpResponse);
		log.info("Parsed PPOrderResponse: {}", responseObj);

		OrderRes orderRes = new OrderRes();
		orderRes.setOrderId(responseObj.getId());
		orderRes.setPayPalStatus(responseObj.getStatus());

		// Use java streams to find read PPOrderResponse List<Link> links and where rel="payer-action", return that "href" field
		List<Link> links = responseObj.getLinks();
		String payerActionLink = links.stream()
				.filter(link -> "payer-action".equals(link.getRel()))
				.map(Link::getHref)
				.findFirst()
				.orElse(null);

		orderRes.setRedirectURl(payerActionLink);

		log.info("Prepared OrderRes: {}", orderRes);

		return orderRes;
	}

}
