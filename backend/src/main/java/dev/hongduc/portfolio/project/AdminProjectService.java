package dev.hongduc.portfolio.project;

import dev.hongduc.portfolio.common.FieldException;
import dev.hongduc.portfolio.common.NotFoundException;
import dev.hongduc.portfolio.skill.Skill;
import dev.hongduc.portfolio.skill.SkillRepository;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class AdminProjectService {

	private final ProjectRepository projects;
	private final SkillRepository skills;

	AdminProjectService(ProjectRepository projects, SkillRepository skills) {
		this.projects = projects;
		this.skills = skills;
	}

	@Transactional(readOnly = true)
	List<ProjectAdminDto> list() {
		return projects.findAllByOrderByDisplayOrderAscIdAsc().stream().map(ProjectAdminDto::from).toList();
	}

	@Transactional(readOnly = true)
	ProjectAdminDto get(long id) {
		return ProjectAdminDto.from(find(id));
	}

	@Transactional
	ProjectAdminDto create(ProjectAdminRequest request) {
		if (projects.existsBySlug(request.slug())) {
			throw slugTaken();
		}
		Project project = new Project();
		apply(request, project);
		return ProjectAdminDto.from(save(project));
	}

	@Transactional
	ProjectAdminDto update(long id, ProjectAdminRequest request) {
		Project project = find(id);
		if (projects.existsBySlugAndIdNot(request.slug(), id)) {
			throw slugTaken();
		}
		apply(request, project);
		return ProjectAdminDto.from(save(project));
	}

	@Transactional
	void delete(long id) {
		projects.delete(find(id));
	}

	@Transactional(readOnly = true)
	boolean isSlugAvailable(String slug, Long excludeId) {
		return excludeId == null ? !projects.existsBySlug(slug) : !projects.existsBySlugAndIdNot(slug, excludeId);
	}

	private Project find(long id) {
		return projects.findWithDetailsById(id)
				.orElseThrow(() -> new NotFoundException("Project %d not found".formatted(id)));
	}

	private Project save(Project project) {
		try {
			return projects.saveAndFlush(project);
		} catch (DataIntegrityViolationException e) {
			// Two saves can pass the existence check at the same time; the unique index is the final word.
			throw slugTaken();
		}
	}

	private void apply(ProjectAdminRequest r, Project p) {
		p.slug = r.slug();
		p.titleEn = r.title().en();
		p.titleVi = r.title().viOrNull();
		p.summaryEn = r.summary().en();
		p.summaryVi = r.summary().viOrNull();
		p.contentEn = r.content().en();
		p.contentVi = r.content().viOrNull();
		p.coverImageUrl = blankToNull(r.coverImageUrl());
		p.repoUrl = blankToNull(r.repoUrl());
		p.liveUrl = blankToNull(r.liveUrl());
		p.kind = r.kind();
		p.featured = r.featured();
		p.status = r.status();
		p.startedOn = r.startedOn();
		p.endedOn = r.endedOn();
		p.displayOrder = r.displayOrder();
		p.skills = resolveSkills(r.skillNames());
		p.links.clear();
		List<ProjectLinkDto> links = r.links() == null ? List.of() : r.links();
		for (int i = 0; i < links.size(); i++) {
			p.links.add(new ProjectLink(p, links.get(i).label(), links.get(i).url(), i));
		}
	}

	private Set<Skill> resolveSkills(List<String> names) {
		if (names == null || names.isEmpty()) {
			return new LinkedHashSet<>();
		}
		Set<String> wanted = new HashSet<>(names);
		List<Skill> found = skills.findByNameIn(wanted);
		if (found.size() != wanted.size()) {
			Set<String> missing = new HashSet<>(wanted);
			found.forEach(s -> missing.remove(s.getName()));
			throw new FieldException(HttpStatus.BAD_REQUEST, "skillNames", "Unknown skills: " + String.join(", ", missing));
		}
		return new LinkedHashSet<>(found);
	}

	private static String blankToNull(String s) {
		return s == null || s.isBlank() ? null : s;
	}

	private static FieldException slugTaken() {
		return new FieldException(HttpStatus.CONFLICT, "slug", "This slug is already used by another project");
	}
}
