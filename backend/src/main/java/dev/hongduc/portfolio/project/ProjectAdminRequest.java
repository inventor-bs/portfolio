package dev.hongduc.portfolio.project;

import dev.hongduc.portfolio.common.HasDateRange;
import dev.hongduc.portfolio.common.LocalizedTextInput;
import dev.hongduc.portfolio.common.ValidDateRange;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

@ValidDateRange
public record ProjectAdminRequest(
		@NotBlank @Size(max = 80) @Pattern(regexp = SLUG, message = "use lowercase letters, digits and single dashes") String slug,
		@Valid @NotNull LocalizedTextInput title,
		@Valid @NotNull LocalizedTextInput summary,
		@Valid @NotNull LocalizedTextInput content,
		@Pattern(regexp = HTTP_URL, message = "must be an http(s) URL") String coverImageUrl,
		@Pattern(regexp = HTTP_URL, message = "must be an http(s) URL") String repoUrl,
		@Pattern(regexp = HTTP_URL, message = "must be an http(s) URL") String liveUrl,
		@NotNull ProjectKind kind,
		boolean featured,
		@NotNull ProjectStatus status,
		LocalDate startedOn,
		LocalDate endedOn,
		int displayOrder,
		List<String> skillNames,
		@Valid List<ProjectLinkDto> links) implements HasDateRange {

	static final String SLUG = "^[a-z0-9]+(?:-[a-z0-9]+)*$";
	static final String HTTP_URL = "^https?://\\S+$";
}
