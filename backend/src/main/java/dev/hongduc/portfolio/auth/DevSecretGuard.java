package dev.hongduc.portfolio.auth;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

/** Fails startup on a missing, too short, or publicly known signing key. */
@Component
class DevSecretGuard {

	/** Same value as in .env.example; it is public, so it may only sign tokens on a dev machine. */
	static final String DEV_SAMPLE_SECRET = "dev-only-sample-secret-change-me-0123456789";

	private static final int MIN_HS256_KEY_BYTES = 32;

	DevSecretGuard(AuthProperties properties, Environment environment) {
		check(properties.jwtSecret(), Arrays.asList(environment.getActiveProfiles()).contains("dev"));
	}

	static void check(String secret, boolean devProfile) {
		if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < MIN_HS256_KEY_BYTES) {
			throw new IllegalStateException("JWT_SECRET must be at least %d bytes".formatted(MIN_HS256_KEY_BYTES));
		}
		if (secret.equals(DEV_SAMPLE_SECRET) && !devProfile) {
			throw new IllegalStateException("JWT_SECRET is the public sample value; set a real secret");
		}
	}
}
