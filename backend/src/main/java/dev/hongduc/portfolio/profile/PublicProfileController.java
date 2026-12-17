package dev.hongduc.portfolio.profile;

import dev.hongduc.portfolio.common.Lang;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/profile")
class PublicProfileController {

	private final ProfileService service;

	PublicProfileController(ProfileService service) {
		this.service = service;
	}

	@GetMapping
	ProfileDto get(@RequestParam(required = false) String lang) {
		return service.get(Lang.parse(lang));
	}
}
