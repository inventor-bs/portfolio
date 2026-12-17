package dev.hongduc.portfolio.project;

import dev.hongduc.portfolio.skill.Skill;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;

final class ProjectSpecs {

	private ProjectSpecs() {
	}

	static Specification<Project> published() {
		return (root, query, cb) -> cb.equal(root.get("status"), ProjectStatus.PUBLISHED);
	}

	static Specification<Project> featured(boolean featured) {
		return (root, query, cb) -> cb.equal(root.get("featured"), featured);
	}

	static Specification<Project> kind(ProjectKind kind) {
		return (root, query, cb) -> cb.equal(root.get("kind"), kind);
	}

	/** Matches by subquery so the projects keep all their skills, not only the matching one. */
	static Specification<Project> hasSkill(String name) {
		return (root, query, cb) -> {
			Subquery<Long> sub = query.subquery(Long.class);
			Root<Project> inner = sub.from(Project.class);
			Join<Project, Skill> skill = inner.join("skills");
			sub.select(inner.<Long>get("id")).where(
					cb.equal(inner.get("id"), root.get("id")),
					cb.equal(cb.lower(skill.get("name")), name.toLowerCase()));
			return cb.exists(sub);
		};
	}

	/** Case-insensitive contains over both languages; LIKE wildcards typed by the user are matched literally. */
	static Specification<Project> matches(String q) {
		String pattern = "%" + escapeLike(q.trim().toLowerCase(Locale.ROOT)) + "%";
		return (root, query, cb) -> cb.or(
				cb.like(cb.lower(root.get("titleEn")), pattern, '\\'),
				cb.like(cb.lower(root.get("titleVi")), pattern, '\\'),
				cb.like(cb.lower(root.get("summaryEn")), pattern, '\\'),
				cb.like(cb.lower(root.get("summaryVi")), pattern, '\\'));
	}

	private static String escapeLike(String s) {
		return s.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
	}
}
