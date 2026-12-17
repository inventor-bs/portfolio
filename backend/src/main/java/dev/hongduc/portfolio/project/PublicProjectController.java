package dev.hongduc.portfolio.project;

import dev.hongduc.portfolio.common.Lang;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/projects")
class PublicProjectController {

	private final ProjectService service;

	PublicProjectController(ProjectService service) {
		this.service = service;
	}

	@GetMapping
	List<ProjectSummaryDto> list(
			@RequestParam(required = false) String q,
			@RequestParam(required = false) String tag,
			@RequestParam(required = false) Boolean featured,
			@RequestParam(required = false) ProjectKind kind,
			@RequestParam(required = false) String lang) {
		return service.list(q, tag, featured, kind, Lang.parse(lang));
	}

	@GetMapping("/{slug}")
	ProjectDetailDto get(@PathVariable String slug, @RequestParam(required = false) String lang) {
		return service.get(slug, Lang.parse(lang));
	}
}
