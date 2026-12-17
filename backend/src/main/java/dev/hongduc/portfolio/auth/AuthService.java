package dev.hongduc.portfolio.auth;

import java.time.Instant;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class AuthService {

	record Session(TokenResponse access, String refreshToken) {
	}

	private final AuthProperties properties;
	private final PasswordEncoder passwordEncoder;
	private final TokenService tokens;
	private final RefreshTokenRepository refreshTokens;

	AuthService(AuthProperties properties, PasswordEncoder passwordEncoder, TokenService tokens,
			RefreshTokenRepository refreshTokens) {
		this.properties = properties;
		this.passwordEncoder = passwordEncoder;
		this.tokens = tokens;
		this.refreshTokens = refreshTokens;
	}

	@Transactional
	Session login(String email, String password) {
		// Always run BCrypt so a wrong email takes as long as a wrong password.
		boolean passwordMatches = passwordEncoder.matches(password, properties.adminPasswordHash());
		boolean emailMatches = properties.adminEmail().equalsIgnoreCase(email.trim());
		if (!passwordMatches || !emailMatches) {
			throw new InvalidCredentialsException("Email or password is incorrect");
		}
		return startSession();
	}

	@Transactional
	Session refresh(String rawRefreshToken) {
		// Rotation: a refresh token works once, so a stolen copy dies at the next legitimate refresh.
		boolean revoked = rawRefreshToken != null && !rawRefreshToken.isBlank()
				&& refreshTokens.revokeIfUsable(TokenService.hash(rawRefreshToken), Instant.now()) == 1;
		if (!revoked) {
			throw new InvalidCredentialsException("Session expired, please log in again");
		}
		return startSession();
	}

	@Transactional
	void logout(String rawRefreshToken) {
		if (rawRefreshToken == null) {
			return;
		}
		refreshTokens.findByTokenHash(TokenService.hash(rawRefreshToken))
				.filter(t -> t.revokedAt == null)
				.ifPresent(t -> t.revokedAt = Instant.now());
	}

	private Session startSession() {
		String raw = tokens.newRefreshTokenValue();
		refreshTokens.save(new RefreshToken(TokenService.hash(raw), Instant.now().plus(properties.refreshTtl())));
		return new Session(tokens.issueAccessToken(properties.adminEmail()), raw);
	}
}
