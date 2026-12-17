package dev.hongduc.portfolio.common;

import jakarta.validation.constraints.NotBlank;

public record LocalizedTextInput(@NotBlank String en, String vi) {

	public String viOrNull() {
		return vi == null || vi.isBlank() ? null : vi;
	}
}
