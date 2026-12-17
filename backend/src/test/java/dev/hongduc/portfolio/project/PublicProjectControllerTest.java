package dev.hongduc.portfolio.project;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.hasItem;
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
class PublicProjectControllerTest {

	@Autowired
	MockMvc mvc;

	@Autowired
	JdbcTemplate jdbc;

	@Test
	void listsOnlyPublishedProjectsInDisplayOrder() throws Exception {
		mvc.perform(get("/api/public/projects"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(5)))
				.andExpect(jsonPath("$[*].slug",
						contains("portfolio", "energy-ops", "procuva", "archive-nex", "vertzero")))
				.andExpect(jsonPath("$[*].slug", not(hasItem("draft-sample"))));
	}

	@Test
	void filtersByFeatured() throws Exception {
		mvc.perform(get("/api/public/projects").param("featured", "true"))
				.andExpect(jsonPath("$", hasSize(1)))
				.andExpect(jsonPath("$[0].slug").value("portfolio"));
	}

	@Test
	void filtersByKind() throws Exception {
		mvc.perform(get("/api/public/projects").param("kind", "PERSONAL"))
				.andExpect(jsonPath("$[*].slug", contains("portfolio")));
		mvc.perform(get("/api/public/projects").param("kind", "WORK"))
				.andExpect(jsonPath("$", hasSize(4)));
	}

	@Test
	void filtersByTagIgnoringCaseAndKeepsAllSkillsOfTheMatch() throws Exception {
		mvc.perform(get("/api/public/projects").param("tag", "angular"))
				.andExpect(jsonPath("$[*].slug", contains("portfolio")))
				.andExpect(jsonPath("$[0].skills", hasSize(7)));
	}

	@Test
	void projectWithoutSkillsOrCoverStillListsWithEmptySkills() throws Exception {
		jdbc.update("""
				insert into project (slug, title_en, summary_en, kind, status, display_order)
				values ('bare', 'Bare', 'No skills, no cover', 'PERSONAL', 'PUBLISHED', 100)
				""");
		mvc.perform(get("/api/public/projects"))
				.andExpect(jsonPath("$[5].slug").value("bare"))
				.andExpect(jsonPath("$[5].skills", hasSize(0)))
				.andExpect(jsonPath("$[5].coverImageUrl").doesNotExist());
	}

	@Test
	void listUsesRequestedLanguage() throws Exception {
		mvc.perform(get("/api/public/projects").param("lang", "vi"))
				.andExpect(jsonPath("$[0].title").value("Portfolio này"));
	}

	@Test
	void returnsProjectDetailBySlug() throws Exception {
		mvc.perform(get("/api/public/projects/portfolio"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.slug").value("portfolio"))
				.andExpect(jsonPath("$.title").value("This portfolio"))
				.andExpect(jsonPath("$.content").value(org.hamcrest.Matchers.startsWith("## What it is")))
				.andExpect(jsonPath("$.skills[*].name", containsInAnyOrder(
						"Angular", "TypeScript", "Tailwind CSS", "Java", "Spring Boot", "PostgreSQL", "Docker")));
	}

	@Test
	void draftProjectIsNotFoundBySlug() throws Exception {
		mvc.perform(get("/api/public/projects/draft-sample"))
				.andExpect(status().isNotFound())
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
	}

	@Test
	void unknownSlugIsNotFoundProblemDetail() throws Exception {
		mvc.perform(get("/api/public/projects/khong-co"))
				.andExpect(status().isNotFound())
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
				.andExpect(jsonPath("$.status").value(404));
	}

	@Test
	void unknownKindIsABadRequest() throws Exception {
		mvc.perform(get("/api/public/projects").param("kind", "XYZ"))
				.andExpect(status().isBadRequest())
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));
	}

	@Test
	void projectWithEmptyContentReturnsEmptyStringNotNull() throws Exception {
		jdbc.update("""
				insert into project (slug, title_en, summary_en, kind, status)
				values ('bare', 'Bare', 'No content', 'PERSONAL', 'PUBLISHED')
				""");
		mvc.perform(get("/api/public/projects/bare"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.content").value(""));
	}

	@Test
	void searchesTitlesAndSummariesIgnoringCase() throws Exception {
		mvc.perform(get("/api/public/projects").param("q", "procurement"))
				.andExpect(jsonPath("$[*].slug", contains("procuva")));
		mvc.perform(get("/api/public/projects").param("q", "PORTFOLIO"))
				.andExpect(jsonPath("$[*].slug", contains("portfolio")));
		mvc.perform(get("/api/public/projects").param("q", "mua sắm"))
				.andExpect(jsonPath("$[*].slug", contains("procuva")));
	}

	@Test
	void searchNeverReturnsDrafts() throws Exception {
		mvc.perform(get("/api/public/projects").param("q", "draft"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(0)));
	}

	@Test
	void blankSearchDoesNotFilter() throws Exception {
		mvc.perform(get("/api/public/projects").param("q", "   "))
				.andExpect(jsonPath("$", hasSize(5)));
	}

	@Test
	void searchCombinesWithTag() throws Exception {
		mvc.perform(get("/api/public/projects").param("q", "system"))
				.andExpect(jsonPath("$[*].slug", contains("procuva", "archive-nex", "vertzero")));
		mvc.perform(get("/api/public/projects").param("q", "system").param("tag", "RxJS"))
				.andExpect(jsonPath("$[*].slug", contains("procuva")));
	}

	@Test
	void likeWildcardsAreTreatedAsPlainCharacters() throws Exception {
		mvc.perform(get("/api/public/projects").param("q", "%"))
				.andExpect(jsonPath("$", hasSize(0)));
		mvc.perform(get("/api/public/projects").param("q", "_"))
				.andExpect(jsonPath("$", hasSize(0)));
		mvc.perform(get("/api/public/projects").param("q", "20-30"))
				.andExpect(jsonPath("$[*].slug", contains("procuva")));
	}
}
