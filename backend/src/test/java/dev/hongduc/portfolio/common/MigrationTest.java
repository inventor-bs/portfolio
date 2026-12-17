package dev.hongduc.portfolio.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import dev.hongduc.portfolio.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;

/** Default profile: only db/migration runs, so production never sees seed data. */
@Import(TestcontainersConfiguration.class)
@SpringBootTest
class MigrationTest {

	@Autowired
	JdbcTemplate jdbc;

	private int count(String table) {
		return jdbc.queryForObject("select count(*) from " + table, Integer.class);
	}

	@Test
	void createsAllPhaseOneTables() {
		Integer tables = jdbc.queryForObject("""
				select count(*) from information_schema.tables
				where table_schema = 'public'
				  and table_name in ('profile', 'skill', 'project', 'project_skill')
				""", Integer.class);
		assertThat(tables).isEqualTo(4);
	}

	@Test
	void withoutDevProfileNoSeedDataIsLoaded() {
		assertThat(count("profile")).isZero();
		assertThat(count("skill")).isZero();
		assertThat(count("project")).isZero();
	}

	@Test
	void rejectsUnknownProjectStatus() {
		assertThatThrownBy(() -> jdbc.update("""
				insert into project (slug, title_en, summary_en, kind, status)
				values ('bad-status', 't', 's', 'PERSONAL', 'ARCHIVED')
				""")).isInstanceOf(DataIntegrityViolationException.class);
	}

	@Test
	void rejectsDuplicateProjectSlug() {
		String sql = """
				insert into project (slug, title_en, summary_en, kind, status)
				values ('dup-slug', 't', 's', 'PERSONAL', 'DRAFT')
				""";
		jdbc.update(sql);
		try {
			assertThatThrownBy(() -> jdbc.update(sql)).isInstanceOf(DataIntegrityViolationException.class);
		} finally {
			jdbc.update("delete from project where slug = 'dup-slug'");
		}
	}
}
