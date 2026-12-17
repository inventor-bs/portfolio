package dev.hongduc.portfolio.auth;

import jakarta.validation.Valid;
import java.time.Duration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
class AuthController {

	static final String REFRESH_COOKIE = "refresh_token";

	private final AuthService auth;
	private final AuthProperties properties;

	AuthController(AuthService auth, AuthProperties properties) {
		this.auth = auth;
		this.properties = properties;
	}

	@PostMapping("/login")
	ResponseEntity<TokenResponse> login(@Valid @RequestBody LoginRequest request) {
		return withSession(auth.login(request.email(), request.password()));
	}

	@PostMapping("/refresh")
	ResponseEntity<TokenResponse> refresh(@CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken) {
		return withSession(auth.refresh(refreshToken));
	}

	@PostMapping("/logout")
	ResponseEntity<Void> logout(@CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken) {
		auth.logout(refreshToken);
		return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO)).build();
	}

	@ExceptionHandler(InvalidCredentialsException.class)
	ResponseEntity<ProblemDetail> invalid(InvalidCredentialsException e) {
		var problem = ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, e.getMessage());
		// A dead session cookie is useless to the browser, so clear it along with the error.
		return ResponseEntity.status(HttpStatus.UNAUTHORIZED).header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO)).body(problem);
	}

	private ResponseEntity<TokenResponse> withSession(AuthService.Session session) {
		return ResponseEntity.ok()
				.header(HttpHeaders.SET_COOKIE, cookie(session.refreshToken(), properties.refreshTtl()))
				.body(session.access());
	}

	private String cookie(String value, Duration maxAge) {
		return ResponseCookie.from(REFRESH_COOKIE, value)
				.httpOnly(true)
				.secure(properties.cookieSecure())
				.sameSite("Strict")
				.path("/api/auth")
				.maxAge(maxAge)
				.build()
				.toString();
	}
}
