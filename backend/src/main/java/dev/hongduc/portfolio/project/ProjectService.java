package dev.hongduc.portfolio.project;

import dev.hongduc.portfolio.common.Lang;
import dev.hongduc.portfolio.common.LocalizedText;
import dev.hongduc.portfolio.common.NotFoundException;
import dev.hongduc.portfolio.skill.Skill;
import dev.hongduc.portfolio.skill.SkillDto;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class ProjectService {

	private final ProjectRepository repository;

	ProjectService(ProjectRepository repository) {
		this.repository = repository;
	}

	@Transactional(readOnly = true)
	List<ProjectSummaryDto> list(String q, String tag, Boolean featured, ProjectKind kind, Lang lang) {
		Specification<Project> spec = ProjectSpecs.published();
		if (q != null && !q.isBlank()) {
			spec = spec.and(ProjectSpecs.matches(q));
		}
		if (tag != null && !tag.isBlank()) {
			spec = spec.and(ProjectSpecs.hasSkill(tag));
		}
		if (featured != null) {
			spec = spec.and(ProjectSpecs.featured(featured));
		}
		if (kind != null) {
			spec = spec.and(ProjectSpecs.kind(kind));
		}
		return repository.findAll(spec, Sort.by("displayOrder", "id")).stream()
				.map(p -> toSummary(p, lang))
				.toList();
	}

	@Transactional(readOnly = true)
	ProjectDetailDto get(String slug, Lang lang) {
		Project p = repository.findBySlugAndStatus(slug, ProjectStatus.PUBLISHED)
				.orElseThrow(() -> new NotFoundException("Project '%s' not found".formatted(slug)));
		return new ProjectDetailDto(
				p.slug,
				new LocalizedText(p.titleEn, p.titleVi).in(lang),
				new LocalizedText(p.summaryEn, p.summaryVi).in(lang),
				// Markdown content is never null for clients; an empty project simply has no body.
				Objects.requireNonNullElse(new LocalizedText(p.contentEn, p.contentVi).in(lang), ""),
				p.coverImageUrl, p.repoUrl, p.liveUrl, p.kind, p.featured, p.startedOn, p.endedOn,
				skillsOf(p),
				p.links.stream().map(ProjectLinkDto::from).toList());
	}

	private ProjectSummaryDto toSummary(Project p, Lang lang) {
		return new ProjectSummaryDto(
				p.slug,
				new LocalizedText(p.titleEn, p.titleVi).in(lang),
				new LocalizedText(p.summaryEn, p.summaryVi).in(lang),
				p.coverImageUrl, p.kind, p.featured, skillsOf(p));
	}

	private List<SkillDto> skillsOf(Project p) {
		return p.skills.stream()
				.sorted(Comparator.comparingInt(Skill::getDisplayOrder))
				.map(SkillDto::from)
				.toList();
	}
}
