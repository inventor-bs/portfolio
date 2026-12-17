package dev.hongduc.portfolio.auth;

import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

	Optional<RefreshToken> findByTokenHash(String tokenHash);

	// One conditional UPDATE instead of read-then-write: when two requests race with the same token,
	// the database lets only one of them change the row, so only one gets a new session.
	@Modifying
	@Query("""
			update RefreshToken t set t.revokedAt = :now
			where t.tokenHash = :tokenHash and t.revokedAt is null and t.expiresAt > :now""")
	int revokeIfUsable(@Param("tokenHash") String tokenHash, @Param("now") Instant now);
}
