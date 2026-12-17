package dev.hongduc.portfolio.skill;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/skills")
class PublicSkillController {

	private final SkillService service;

	PublicSkillController(SkillService service) {
		this.service = service;
	}

	@GetMapping
	List<SkillDto> list() {
		return service.list();
	}
}
