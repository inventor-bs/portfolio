package dev.hongduc.portfolio.project;

import dev.hongduc.portfolio.skill.SkillDto;
import java.time.LocalDate;
import java.util.List;

public record ProjectDetailDto(
		String slug,
		String title,
		String summary,
		String content,
		String coverImageUrl,
		String repoUrl,
		String liveUrl,
		ProjectKind kind,
		boolean featured,
		LocalDate startedOn,
		LocalDate endedOn,
		List<SkillDto> skills,
		List<ProjectLinkDto> links) {
}
