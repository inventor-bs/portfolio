package dev.hongduc.portfolio.project;

import dev.hongduc.portfolio.skill.SkillDto;
import java.util.List;

public record ProjectSummaryDto(
		String slug,
		String title,
		String summary,
		String coverImageUrl,
		ProjectKind kind,
		boolean featured,
		List<SkillDto> skills) {
}
