package dev.hongduc.portfolio.skill;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.hongduc.portfolio.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class PublicSkillControllerTest {

	@Autowired
	MockMvc mvc;

	@Test
	void listsSkillsInDisplayOrder() throws Exception {
		mvc.perform(get("/api/public/skills"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].name").value("TypeScript"))
				.andExpect(jsonPath("$[0].category").value("FRONTEND"))
				.andExpect(jsonPath("$[0].iconKey").value("typescript"))
				.andExpect(jsonPath("$[12].name").value("Git"));
	}
}
