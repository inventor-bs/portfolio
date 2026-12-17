package dev.hongduc.portfolio.skill;

public record SkillDto(String name, String category, String iconKey) {

	public static SkillDto from(Skill s) {
		return new SkillDto(s.getName(), s.getCategory(), s.getIconKey());
	}
}
