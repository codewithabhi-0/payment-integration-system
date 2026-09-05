package com.hulkhiretech.payments;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@EnableDiscoveryClient

@SpringBootApplication
public class PaypalProviderServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(PaypalProviderServiceApplication.class, args);
	}

}
