package dev.hongduc.portfolio.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import dev.hongduc.portfolio.TestcontainersConfiguration;
import jakarta.servlet.http.Cookie;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class AuthControllerTest {

	@Autowired
	MockMvc mvc;

	@Autowired
	JdbcTemplate jdbc;

	@Autowired
	AuthService authService;

	private MvcResult login(String email, String password) throws Exception {
		return mvc.perform(post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)))
				.andReturn();
	}

	private static Cookie refreshCookie(MvcResult result) {
		return result.getResponse().getCookie("refresh_token");
	}

	private static String accessToken(MvcResult result) throws Exception {
		return JsonPath.read(result.getResponse().getContentAsString(), "$.accessToken");
	}

	@Test
	void loginWithCorrectCredentialsReturnsAccessTokenAndStrictHttpOnlyCookie() throws Exception {
		MvcResult result = login("admin@test.local", "test-password");
		assertThat(result.getResponse().getStatus()).isEqualTo(200);
		assertThat(accessToken(result)).isNotBlank();
		String setCookie = result.getResponse().getHeader("Set-Cookie");
		assertThat(setCookie).contains("refresh_token=", "HttpOnly", "SameSite=Strict", "Path=/api/auth");
	}

	@Test
	void accessTokenFromLoginOpensTheAdminApi() throws Exception {
		String token = accessToken(login("admin@test.local", "test-password"));
		mvc.perform(get("/api/admin/projects").header("Authorization", "Bearer " + token))
				.andExpect(result -> assertThat(result.getResponse().getStatus()).isNotEqualTo(401));
	}

	@Test
	void wrongPasswordAndWrongEmailGetTheSameUnauthorizedProblem() throws Exception {
		MvcResult badPassword = login("admin@test.local", "nope");
		MvcResult badEmail = login("someone@test.local", "test-password");
		assertThat(badPassword.getResponse().getStatus()).isEqualTo(401);
		assertThat(badEmail.getResponse().getStatus()).isEqualTo(401);
		assertThat(badPassword.getResponse().getContentType()).contains("application/problem+json");
		assertThat(badPassword.getResponse().getContentAsString()).isEqualTo(badEmail.getResponse().getContentAsString());
	}

	@Test
	void refreshRotatesTheCookieAndTheOldOneStopsWorking() throws Exception {
		Cookie first = refreshCookie(login("admin@test.local", "test-password"));

		MvcResult refreshed = mvc.perform(post("/api/auth/refresh").cookie(first)).andReturn();
		assertThat(refreshed.getResponse().getStatus()).isEqualTo(200);
		assertThat(accessToken(refreshed)).isNotBlank();
		Cookie second = refreshCookie(refreshed);
		assertThat(second.getValue()).isNotEqualTo(first.getValue());

		mvc.perform(post("/api/auth/refresh").cookie(first))
				.andExpect(status().isUnauthorized())
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
		mvc.perform(post("/api/auth/refresh").cookie(second)).andExpect(status().isOk());
	}

	@Test
	void refreshWithoutCookieIsUnauthorized() throws Exception {
		mvc.perform(post("/api/auth/refresh")).andExpect(status().isUnauthorized());
	}

	@Test
	void logoutRevokesTheRefreshTokenAndClearsTheCookie() throws Exception {
		Cookie cookie = refreshCookie(login("admin@test.local", "test-password"));
		mvc.perform(post("/api/auth/logout").cookie(cookie))
				.andExpect(status().isNoContent())
				.andExpect(header().string("Set-Cookie", containsString("Max-Age=0")));
		mvc.perform(post("/api/auth/refresh").cookie(cookie)).andExpect(status().isUnauthorized());
	}

	@Test
	void databaseStoresOnlyAHashOfTheRefreshToken() throws Exception {
		Cookie cookie = refreshCookie(login("admin@test.local", "test-password"));
		Integer raw = jdbc.queryForObject(
				"select count(*) from refresh_token where token_hash = ?", Integer.class, cookie.getValue());
		assertThat(raw).isZero();
	}

	@Test
	void blankLoginBodyIsABadRequest() throws Exception {
		mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"\",\"password\":\"\"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.status").value(400));
	}

	@Test
	void concurrentRefreshesWithOneTokenStartOnlyOneSession() throws Exception {
		String token = authService.login("admin@test.local", "test-password").refreshToken();
		int attempts = 8;
		CountDownLatch start = new CountDownLatch(1);
		ExecutorService pool = Executors.newFixedThreadPool(attempts);
		try {
			List<Future<Boolean>> results = new ArrayList<>();
			for (int i = 0; i < attempts; i++) {
				Callable<Boolean> attempt = () -> {
					start.await();
					try {
						authService.refresh(token);
						return true;
					} catch (InvalidCredentialsException e) {
						return false;
					}
				};
				results.add(pool.submit(attempt));
			}
			start.countDown();
			int succeeded = 0;
			for (Future<Boolean> result : results) {
				if (result.get()) {
					succeeded++;
				}
			}
			assertThat(succeeded).isEqualTo(1);
		} finally {
			pool.shutdownNow();
		}
	}
}
