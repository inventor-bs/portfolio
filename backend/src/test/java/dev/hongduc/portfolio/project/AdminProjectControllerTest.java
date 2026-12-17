package dev.hongduc.portfolio.project;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import dev.hongduc.portfolio.TestcontainersConfiguration;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@Transactional
class AdminProjectControllerTest {

	@Autowired
	MockMvc mvc;

	@Autowired
	EntityManager em;

	private String bearer;

	@BeforeEach
	void login() throws Exception {
		String body = mvc.perform(post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"email\":\"admin@test.local\",\"password\":\"test-password\"}"))
				.andReturn().getResponse().getContentAsString();
		bearer = "Bearer " + JsonPath.read(body, "$.accessToken");
	}

	private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder request) {
		return request.header("Authorization", bearer).contentType(MediaType.APPLICATION_JSON);
	}

	private static String body(String slug, String titleEn, String startedOn, String endedOn, String linkUrl) {
		return """
				{
				  "slug": "%s",
				  "title": {"en": "%s", "vi": "Tiêu đề"},
				  "summary": {"en": "Summary", "vi": null},
				  "content": {"en": "## Body", "vi": ""},
				  "coverImageUrl": null, "repoUrl": "https://github.com/x/y", "liveUrl": null,
				  "kind": "PERSONAL", "featured": false, "status": "DRAFT",
				  "startedOn": %s, "endedOn": %s, "displayOrder": 7,
				  "skillNames": ["Angular", "Java"],
				  "links": [
				    {"label": "Design doc", "url": "%s"},
				    {"label": "Demo video", "url": "https://example.com/video"}
				  ]
				}
				""".formatted(slug, titleEn, startedOn, endedOn, linkUrl);
	}

	private static String valid(String slug) {
		return body(slug, "New project", "\"2026-01-01\"", "\"2026-02-01\"", "https://example.com/doc");
	}

	private long create(String slug) throws Exception {
		String location = mvc.perform(auth(post("/api/admin/projects")).content(valid(slug)))
				.andExpect(status().isCreated())
				.andReturn().getResponse().getHeader("Location");
		return Long.parseLong(location.substring(location.lastIndexOf('/') + 1));
	}

	@Test
	void requiresAToken() throws Exception {
		mvc.perform(get("/api/admin/projects")).andExpect(status().isUnauthorized());
	}

	@Test
	void listsAllProjectsIncludingDraftsWithBothLanguages() throws Exception {
		mvc.perform(auth(get("/api/admin/projects")))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[*].slug", hasItem("draft-sample")))
				.andExpect(jsonPath("$[0].title.en").value("This portfolio"))
				.andExpect(jsonPath("$[0].title.vi").value("Portfolio này"));
	}

	@Test
	void createsAProjectWithLinksAndSkills() throws Exception {
		long id = create("new-project");
		mvc.perform(auth(get("/api/admin/projects/" + id)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.slug").value("new-project"))
				.andExpect(jsonPath("$.title.vi").value("Tiêu đề"))
				.andExpect(jsonPath("$.content.vi").doesNotExist())
				.andExpect(jsonPath("$.links[*].label", contains("Design doc", "Demo video")))
				.andExpect(jsonPath("$.skillNames", contains("Angular", "Java")));
	}

	@Test
	void rejectsABadSlugFormat() throws Exception {
		mvc.perform(auth(post("/api/admin/projects")).content(valid("Bad Slug")))
				.andExpect(status().isBadRequest())
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
				.andExpect(jsonPath("$.errors.slug").exists());
	}

	@Test
	void requiresEnglishTitle() throws Exception {
		mvc.perform(auth(post("/api/admin/projects")).content(
						body("no-title", "", "null", "null", "https://example.com/doc")))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors['title.en']").exists());
	}

	@Test
	void rejectsEndDateBeforeStartDateOnTheEndField() throws Exception {
		mvc.perform(auth(post("/api/admin/projects")).content(
						body("bad-dates", "T", "\"2026-03-01\"", "\"2026-02-01\"", "https://example.com/doc")))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.endedOn").exists());
	}

	@Test
	void rejectsAnInvalidLinkUrl() throws Exception {
		mvc.perform(auth(post("/api/admin/projects")).content(
						body("bad-link", "T", "null", "null", "not a url")))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors['links[0].url']").exists());
	}

	@Test
	void rejectsUnknownSkillNames() throws Exception {
		String json = valid("unknown-skill").replace("\"Java\"", "\"Cobol\"");
		mvc.perform(auth(post("/api/admin/projects")).content(json))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.skillNames").exists());
	}

	@Test
	void duplicateSlugIsAConflict() throws Exception {
		mvc.perform(auth(post("/api/admin/projects")).content(valid("portfolio")))
				.andExpect(status().isConflict())
				.andExpect(jsonPath("$.errors.slug").exists());
	}

	@Test
	void updateKeepingItsOwnSlugSucceeds() throws Exception {
		long id = create("keep-slug");
		String updated = body("keep-slug", "Renamed", "null", "null", "https://example.com/doc");
		mvc.perform(auth(put("/api/admin/projects/" + id)).content(updated))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.title.en").value("Renamed"));
	}

	@Test
	void updateToAnotherProjectsSlugIsAConflict() throws Exception {
		long id = create("will-collide");
		mvc.perform(auth(put("/api/admin/projects/" + id)).content(valid("portfolio")))
				.andExpect(status().isConflict());
	}

	@Test
	void deleteRemovesTheProject() throws Exception {
		long id = create("to-delete");
		mvc.perform(auth(delete("/api/admin/projects/" + id))).andExpect(status().isNoContent());
		mvc.perform(auth(get("/api/admin/projects/" + id))).andExpect(status().isNotFound());
	}

	@Test
	void slugAvailabilityIgnoresTheProjectBeingEdited() throws Exception {
		long id = create("mine");
		mvc.perform(auth(get("/api/admin/projects/slug-available").param("slug", "portfolio")))
				.andExpect(jsonPath("$.available").value(false));
		mvc.perform(auth(get("/api/admin/projects/slug-available").param("slug", "mine")
						.param("excludeId", String.valueOf(id))))
				.andExpect(jsonPath("$.available").value(true));
		mvc.perform(auth(get("/api/admin/projects/slug-available").param("slug", "brand-new")))
				.andExpect(jsonPath("$.available").value(true));
	}

	@Test
	void publicDetailShowsLinksOncePublished() throws Exception {
		String json = valid("public-links").replace("\"DRAFT\"", "\"PUBLISHED\"");
		mvc.perform(auth(post("/api/admin/projects")).content(json)).andExpect(status().isCreated())
				.andExpect(header().exists("Location"));
		mvc.perform(get("/api/public/projects/public-links"))
				.andExpect(jsonPath("$.links[0].label").value("Design doc"))
				.andExpect(jsonPath("$.links[1].url").value("https://example.com/video"));
	}

	// The class-level transaction keeps saved entities in memory; clearing it makes each read
	// come from the database, as it does for a real request.
	@Test
	void linksAreNotRepeatedPerSkillAcrossReadAndSave() throws Exception {
		long id = create("links-per-skill");
		em.flush();
		em.clear();

		String loaded = mvc.perform(auth(get("/api/admin/projects/" + id)))
				.andExpect(jsonPath("$.links.length()").value(2))
				.andReturn().getResponse().getContentAsString();
		em.clear();

		mvc.perform(auth(put("/api/admin/projects/" + id)).content(loaded)).andExpect(status().isOk());
		em.flush();
		em.clear();

		mvc.perform(auth(get("/api/admin/projects/" + id)))
				.andExpect(jsonPath("$.links[*].label", contains("Design doc", "Demo video")));
	}
}
