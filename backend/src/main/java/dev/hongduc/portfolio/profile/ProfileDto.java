package dev.hongduc.portfolio.profile;

import java.math.BigDecimal;

public record ProfileDto(
		String fullName,
		String headline,
		String bio,
		String location,
		boolean openToWork,
		String nowLearning,
		String email,
		String githubUrl,
		String linkedinUrl,
		String avatarUrl,
		String cvUrl,
		BigDecimal yearsOfExperience) {
}
