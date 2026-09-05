package com.hulkhiretech.payments.paypal.createorder.req;


import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class PurchaseUnit {

    @JsonProperty("invoice_id")
    private String invoiceId;

    private Amount amount;

}