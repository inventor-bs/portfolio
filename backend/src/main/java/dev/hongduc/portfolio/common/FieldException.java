package dev.hongduc.portfolio.common;

import org.springframework.http.HttpStatus;

/** A business rule failure tied to one input field, reported like a validation error. */
public class FieldException extends RuntimeException {

	private final HttpStatus status;
	private final String field;

	public FieldException(HttpStatus status, String field, String message) {
		super(message);
		this.status = status;
		this.field = field;
	}

	public HttpStatus status() {
		return status;
	}

	public String field() {
		return field;
	}
}
