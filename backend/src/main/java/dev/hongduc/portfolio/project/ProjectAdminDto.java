package dev.hongduc.portfolio.project;

import dev.hongduc.portfolio.common.LocalizedText;
import dev.hongduc.portfolio.skill.Skill;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

public record ProjectAdminDto(
		Long id,
		String slug,
		LocalizedText title,
		LocalizedText summary,
		LocalizedText content,
		String coverImageUrl,
		String repoUrl,
		String liveUrl,
		ProjectKind kind,
		boolean featured,
		ProjectStatus status,
		LocalDate startedOn,
		LocalDate endedOn,
		int displayOrder,
		List<String> skillNames,
		List<ProjectLinkDto> links) {

	static ProjectAdminDto from(Project p) {
		return new ProjectAdminDto(
				p.id, p.slug,
				new LocalizedText(p.titleEn, p.titleVi),
				new LocalizedText(p.summaryEn, p.summaryVi),
				new LocalizedText(p.contentEn, p.contentVi),
				p.coverImageUrl, p.repoUrl, p.liveUrl, p.kind, p.featured, p.status,
				p.startedOn, p.endedOn, p.displayOrder,
				p.skills.stream().sorted(Comparator.comparingInt(Skill::getDisplayOrder)).map(Skill::getName).toList(),
				p.links.stream().map(ProjectLinkDto::from).toList());
	}
}
