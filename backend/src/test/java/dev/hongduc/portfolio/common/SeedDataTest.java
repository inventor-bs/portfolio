package dev.hongduc.portfolio.common;

import static org.assertj.core.api.Assertions.assertThat;

import dev.hongduc.portfolio.TestcontainersConfiguration;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
@ActiveProfiles("dev")
class SeedDataTest {

	@Autowired
	JdbcTemplate jdbc;

	@Test
	void seedsExactlyOneProfile() {
		assertThat(jdbc.queryForObject("select count(*) from profile", Integer.class)).isEqualTo(1);
	}

	@Test
	void seedsSkills() {
		assertThat(jdbc.queryForObject("select count(*) from skill", Integer.class)).isGreaterThanOrEqualTo(5);
	}

	@Test
	void seedsPortfolioProjectAsFeaturedPersonalAndPublished() {
		Map<String, Object> row = jdbc.queryForMap(
				"select kind, featured, status from project where slug = 'portfolio'");
		assertThat(row).containsEntry("kind", "PERSONAL").containsEntry("featured", true)
				.containsEntry("status", "PUBLISHED");
	}

	@Test
	void portfolioProjectIsTaggedWithSkills() {
		Integer linked = jdbc.queryForObject("""
				select count(*) from project_skill ps join project p on p.id = ps.project_id
				where p.slug = 'portfolio'
				""", Integer.class);
		assertThat(linked).isGreaterThanOrEqualTo(3);
	}

	@Test
	void seedsAtLeastOneDraftProjectForVisibilityTests() {
		assertThat(jdbc.queryForObject("select count(*) from project where status = 'DRAFT'", Integer.class))
				.isGreaterThanOrEqualTo(1);
	}
}
