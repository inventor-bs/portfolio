package dev.hongduc.portfolio.profile;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.hongduc.portfolio.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@Transactional
class PublicProfileControllerTest {

	@Autowired
	MockMvc mvc;

	@Autowired
	JdbcTemplate jdbc;

	@Test
	void returnsEnglishByDefault() throws Exception {
		mvc.perform(get("/api/public/profile"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.fullName").value("Nguyen Hong Duc"))
				.andExpect(jsonPath("$.headline").value("Fullstack developer who cares about frontend craft."))
				.andExpect(jsonPath("$.openToWork").value(true))
				.andExpect(jsonPath("$.githubUrl").value("https://github.com/inventor-bs"));
	}

	@Test
	void returnsVietnameseWhenRequested() throws Exception {
		mvc.perform(get("/api/public/profile").param("lang", "vi"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.headline").value("Lập trình viên fullstack, chú trọng chất lượng frontend."));
	}

	@Test
	void fallsBackToEnglishWhenVietnameseIsBlank() throws Exception {
		jdbc.update("update profile set headline_vi = ''");
		mvc.perform(get("/api/public/profile").param("lang", "vi"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.headline").value("Fullstack developer who cares about frontend craft."));
	}

	@Test
	void unsupportedLanguageIsABadRequestProblemDetail() throws Exception {
		mvc.perform(get("/api/public/profile").param("lang", "fr"))
				.andExpect(status().isBadRequest())
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
				.andExpect(jsonPath("$.status").value(400));
	}

	@Test
	void missingProfileIsANotFoundProblemDetail() throws Exception {
		jdbc.update("delete from profile");
		mvc.perform(get("/api/public/profile"))
				.andExpect(status().isNotFound())
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
	}
}
