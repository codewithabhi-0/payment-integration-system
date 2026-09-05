package com.hulkhiretech.payments.http;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

import lombok.Builder;
import lombok.Data;

@Builder
@Data

public class HttpRequest {

	
	 private  HttpMethod httpmethod;
	 private String urls;
	 private HttpHeaders httpheaders;
	 private Object body;
	
}
