package dev.hongduc.portfolio.auth;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.hongduc.portfolio.TestcontainersConfiguration;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class SecurityRulesTest {

	@Autowired
	MockMvc mvc;

	@Autowired
	JwtEncoder appEncoder;

	private static String sign(JwtEncoder encoder, Instant expiresAt) {
		JwtClaimsSet claims = JwtClaimsSet.builder()
				.subject("admin@test.local")
				.issuedAt(expiresAt.minus(15, ChronoUnit.MINUTES))
				.expiresAt(expiresAt)
				.claim("scope", "admin")
				.build();
		return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
				.getTokenValue();
	}

	@Test
	void publicApiStaysOpen() throws Exception {
		mvc.perform(get("/api/public/projects")).andExpect(status().isOk());
	}

	@Test
	void adminApiWithoutTokenIsUnauthorizedProblemDetail() throws Exception {
		mvc.perform(get("/api/admin/projects"))
				.andExpect(status().isUnauthorized())
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
	}

	@Test
	void tokenSignedWithAnotherKeyIsRejected() throws Exception {
		var otherKey = new SecretKeySpec(
				"another-secret-that-is-long-enough-123456".getBytes(StandardCharsets.UTF_8), "HmacSHA256");
		String token = sign(NimbusJwtEncoder.withSecretKey(otherKey).build(), Instant.now().plus(5, ChronoUnit.MINUTES));
		mvc.perform(get("/api/admin/projects").header("Authorization", "Bearer " + token))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void expiredTokenIsRejected() throws Exception {
		// Beyond the decoder's default clock skew allowance.
		String token = sign(appEncoder, Instant.now().minus(10, ChronoUnit.MINUTES));
		mvc.perform(get("/api/admin/projects").header("Authorization", "Bearer " + token))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void validTokenPassesTheSecurityLayer() throws Exception {
		String token = sign(appEncoder, Instant.now().plus(5, ChronoUnit.MINUTES));
		// No admin controller exists yet, so a valid token reaches MVC and gets 404 instead of 401.
		mvc.perform(get("/api/admin/projects").header("Authorization", "Bearer " + token))
				.andExpect(status().isNotFound());
	}
}
