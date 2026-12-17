package dev.hongduc.portfolio.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "refresh_token")
class RefreshToken {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	Long id;

	@Column(name = "token_hash")
	String tokenHash;

	@Column(name = "expires_at")
	Instant expiresAt;

	@Column(name = "revoked_at")
	Instant revokedAt;

	protected RefreshToken() {
	}

	RefreshToken(String tokenHash, Instant expiresAt) {
		this.tokenHash = tokenHash;
		this.expiresAt = expiresAt;
	}

	boolean isUsable(Instant now) {
		return revokedAt == null && expiresAt.isAfter(now);
	}
}
