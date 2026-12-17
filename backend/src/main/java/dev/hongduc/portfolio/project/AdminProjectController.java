package dev.hongduc.portfolio.project;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/projects")
class AdminProjectController {

	private final AdminProjectService service;

	AdminProjectController(AdminProjectService service) {
		this.service = service;
	}

	@GetMapping
	List<ProjectAdminDto> list() {
		return service.list();
	}

	@GetMapping("/{id:\\d+}")
	ProjectAdminDto get(@PathVariable long id) {
		return service.get(id);
	}

	@PostMapping
	ResponseEntity<ProjectAdminDto> create(@Valid @RequestBody ProjectAdminRequest request) {
		ProjectAdminDto created = service.create(request);
		return ResponseEntity.created(URI.create("/api/admin/projects/" + created.id())).body(created);
	}

	@PutMapping("/{id:\\d+}")
	ProjectAdminDto update(@PathVariable long id, @Valid @RequestBody ProjectAdminRequest request) {
		return service.update(id, request);
	}

	@DeleteMapping("/{id:\\d+}")
	ResponseEntity<Void> delete(@PathVariable long id) {
		service.delete(id);
		return ResponseEntity.noContent().build();
	}

	@GetMapping("/slug-available")
	Map<String, Boolean> slugAvailable(@RequestParam String slug, @RequestParam(required = false) Long excludeId) {
		return Map.of("available", service.isSlugAvailable(slug, excludeId));
	}
}
