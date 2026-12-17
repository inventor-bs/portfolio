package dev.hongduc.portfolio.auth;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.auth")
public record AuthProperties(
		String adminEmail,
		String adminPasswordHash,
		String jwtSecret,
		Duration accessTtl,
		Duration refreshTtl,
		boolean cookieSecure) {
}
