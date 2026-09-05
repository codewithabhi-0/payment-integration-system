package com.hulkhiretech.payments.service.helper;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.hulkhiretech.payments.constant.Constant;
import com.hulkhiretech.payments.constant.ErrorCodeEnum;
import com.hulkhiretech.payments.exception.PayPalproviderException;
import com.hulkhiretech.payments.http.HttpRequest;
import com.hulkhiretech.payments.paypal.PayPalErrorResponse;
import com.hulkhiretech.payments.paypal.createorder.response.PPOrderResponse;
import com.hulkhiretech.payments.service.UniqueIdGenerator;
import com.hulkhiretech.payments.util.ErrorUtil;
import com.hulkhiretech.payments.util.JsonUtil;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class CaptureOrderHelper {

    private final UniqueIdGenerator uniqueIdGenerator;

    private final JsonUtil jsonUtil;

    @Value("${paypal.captureOrderUrl}")
    private String paypalCaptureOrderUrl;

    public HttpRequest prepareCaptureRequest(String orderId, String accessToken) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.set(Constant.PAY_PAL_REQUEST_ID, uniqueIdGenerator.getUniqueReqId());
        headers.setContentType(MediaType.APPLICATION_JSON);

        // replace placeholder {orderId} in configured capture URL
        String url = paypalCaptureOrderUrl.replace("{orderId}", orderId);
        log.info("Prepared capture request for URL={}", url);

        HttpRequest httpRequest = HttpRequest.builder()
        	    .httpmethod(HttpMethod.POST)
        	    .urls(url)
        	    .httpheaders(headers)
                .body("{}")
                .build();

        return httpRequest;
    }

    public PPOrderResponse processCaptureResponse(ResponseEntity<String> httpResponse) {
        log.info("Processing capture response: status={}, body={}", httpResponse.getStatusCode(), httpResponse.getBody());

        if (httpResponse.getStatusCode().is2xxSuccessful()) {
            PPOrderResponse responseObj = jsonUtil.fromJson(httpResponse.getBody(), PPOrderResponse.class);
            log.info("Parsed PPOrderResponse: {}", responseObj);

            if (responseObj != null 
            		&& responseObj.getId() != null 
            		&& responseObj.getStatus() != null) {
                log.info("Capture response contains order id and status. Order ID: {}, Status: {}", responseObj.getId(), responseObj.getStatus());
                return responseObj;
            }

            log.error("Unexpected response from PayPal capture: missing required fields 'id' or 'status'");
            throw new PayPalproviderException(
                    ErrorCodeEnum.INVALID_PAYPAL_RESPONSE.getErrorCode(),
                    ErrorCodeEnum.INVALID_PAYPAL_RESPONSE.getErrorMessage(),
                    HttpStatus.BAD_GATEWAY);
        }

        if (httpResponse.getStatusCode().is4xxClientError() 
        		|| httpResponse.getStatusCode().is5xxServerError()) {
            log.error("PayPal capture returned error status={}, body={}", httpResponse.getStatusCode(), httpResponse.getBody());

            PayPalErrorResponse errorResponse = jsonUtil.fromJson(httpResponse.getBody(), PayPalErrorResponse.class);
            log.info("Parsed PaypalErrorResponse: {}", errorResponse);

            if (errorResponse != null && (errorResponse.getName() != null || errorResponse.getError() != null)) {
                String dynamicErrorMessage = ErrorUtil.generateErrorMessage(errorResponse);
                throw new PayPalproviderException(
                        ErrorCodeEnum.PAYPAL_ERROR.getErrorCode(),
                        dynamicErrorMessage,
                        HttpStatus.valueOf(httpResponse.getStatusCode().value()));
            }
        }

        log.error("Invalid response from PayPal capture: status={}, body={}", httpResponse.getStatusCode(), httpResponse.getBody());
        throw new PayPalproviderException(
                ErrorCodeEnum.INVALID_PAYPAL_RESPONSE.getErrorCode(),
                ErrorCodeEnum.INVALID_PAYPAL_RESPONSE.getErrorMessage(),
                HttpStatus.BAD_GATEWAY);
    }

}
