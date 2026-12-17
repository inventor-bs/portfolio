package dev.hongduc.portfolio.common;

public class InvalidLangException extends RuntimeException {

	public InvalidLangException(String raw) {
		super("Unsupported language '%s', expected 'en' or 'vi'".formatted(raw));
	}
}
