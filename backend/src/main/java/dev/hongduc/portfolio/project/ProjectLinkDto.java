package dev.hongduc.portfolio.project;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ProjectLinkDto(
		@NotBlank String label,
		@NotBlank @Pattern(regexp = ProjectAdminRequest.HTTP_URL, message = "must be an http(s) URL") String url) {

	static ProjectLinkDto from(ProjectLink link) {
		return new ProjectLinkDto(link.label, link.url);
	}
}
