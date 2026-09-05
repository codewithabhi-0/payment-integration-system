package com.hulkhiretech.payments.service.impl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.hulkhiretech.payments.dto.TransactionDTO;
import com.hulkhiretech.payments.pojo.CreatePaymentReq;
import com.hulkhiretech.payments.pojo.PaymentResponse;
import com.hulkhiretech.payments.service.PaymentStatusService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@ExtendWith(MockitoExtension.class)
public class PaymentServiceimplTest {

    @InjectMocks
    private PaymentServiceimpl paymentServiceimpl;

    @Mock
    private PaymentStatusService paymentStatusService;

    @Test
    public void testCreatePayment() {

        // Arrange

        // Arrange data for calling functional method
        CreatePaymentReq createPaymentReq =
                new CreatePaymentReq();

        TransactionDTO transactionDTO =
                new TransactionDTO();

        transactionDTO.setTxnReference("TEST-TXN-123");
        transactionDTO.setTxnStatusId(1);

        when(paymentStatusService.processStatus(
                any(TransactionDTO.class)))
                .thenReturn(transactionDTO);

        // Act

        // Call functional method for testing
        PaymentResponse paymentResponse =
                paymentServiceimpl.createPayment(
                        createPaymentReq);

        // Assert

        // Verify
        assertNotNull(paymentResponse);

        assertNotNull(
                paymentResponse.getTxnReference());

        assertNotNull(
                paymentResponse.getTxnStatusId());

        assertEquals(
                1,
                paymentResponse.getTxnStatusId());

        assertEquals(
                "TEST-TXN-123",
                paymentResponse.getTxnReference());

        log.info("Test method executed");
    }
}