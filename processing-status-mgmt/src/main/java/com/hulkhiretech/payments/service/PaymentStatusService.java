package com.hulkhiretech.payments.service;

import org.springframework.stereotype.Service;

import com.hulkhiretech.payments.dto.TransactionDTO;
import com.hulkhiretech.payments.service.factory.TxnStatusFactory;
import com.hulkhiretech.payments.service.interfaces.TxnStatusProcessor;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class PaymentStatusService {

	private final TxnStatusFactory txnStatusFactory;
	private TransactionDTO transactionDTO;
	
    public TransactionDTO processStatus(TransactionDTO transactionDto) {
        log.info("processStatus called with status={}", transactionDto);
        
       TxnStatusProcessor processor =  txnStatusFactory.getStatusProcessor(
    		   transactionDto.getTxnStatusId());
       log.info("processor obtained" + "processor: {}", processor.getClass().
    		   getSimpleName()
    		   );
       TransactionDTO    txnDto = processor.processStatus(transactionDto);
       
    log.info("processor response: {}", txnDto );
        return txnDto ;
    }
}
