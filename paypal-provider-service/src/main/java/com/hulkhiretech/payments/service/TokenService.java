package com.hulkhiretech.payments.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hulkhiretech.payments.constant.Constant;
import com.hulkhiretech.payments.http.HttpRequest;
import com.hulkhiretech.payments.http.HttpServiceEngine;
import com.hulkhiretech.payments.paypal.PaypalAuthResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class TokenService {

    @Value("${paypal.clientId}")
    private String clientId;

    @Value("${paypal.clientSecret}")
    private String clientSecret;

    @Value("${paypal.oauthUrl}")
    private String paypalOAuthUrl;

    private final HttpServiceEngine httpServiceEngine;

    private final ObjectMapper objectMapper;

    private final RedisService redisService;

    private static final String PAYPAL_ACCESS_TOKEN = "PAYPAL_ACCESS_TOKEN";

    public String getAccessToken() {

        log.info("Retrieving access token from Redis...");

        // 1. First check Redis
        String accessToken = redisService.getValue(PAYPAL_ACCESS_TOKEN);

        log.info("Access token retrieved from Redis: {}", accessToken);

        if (accessToken != null && !accessToken.isBlank()) {
            log.info("Using cached access token");
            return accessToken;
        }

        // 2. Token Redis mein nahi mila
        log.info("Access token not found in Redis. Generating new token...");

        HttpHeaders ourCustomHeaders = new HttpHeaders();
        ourCustomHeaders.setBasicAuth(clientId, clientSecret);
        ourCustomHeaders.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        body.add(Constant.GRANT_TYPE, Constant.CLIENT_CREDENTIALS);

        HttpRequest httpRequest = HttpRequest.builder()
                .httpmethod(HttpMethod.POST)
                .urls(paypalOAuthUrl)
                .httpheaders(ourCustomHeaders)
                .body(body)
                .build();

        ResponseEntity<String> paypalOAuthResponseJson =
                httpServiceEngine.makeHttpCall(httpRequest);

        log.info("HttpServiceEngine response={}", paypalOAuthResponseJson);

        try {

            // 3. PayPal response ko Java object mein convert karo
            PaypalAuthResponse response =
                    objectMapper.readValue(
                            paypalOAuthResponseJson.getBody(),
                            PaypalAuthResponse.class);

            // 4. PayPal se access token nikalo
            accessToken = response.getAccessToken();

            log.info("New access token generated successfully.");

            // 5. PayPal se token expiry nikalo
            long expiresIn = response.getExpiresIn();

            log.info("PayPal token expires in {} seconds", expiresIn);

            // 6. Token Redis mein cache karo
            // 60 seconds buffer rakha hai
            redisService.setValueWithExpiry(
                    PAYPAL_ACCESS_TOKEN,
                    accessToken,
                    expiresIn - 60
            );

            log.info("Access token saved in Redis successfully.");

            // 7. New token return karo
            return accessToken;

        } catch (Exception e) {

            log.error("Error parsing PayPal OAuth response", e);

            throw new RuntimeException(
                    "Failed to parse PayPal OAuth response", e);
        }
    }
}