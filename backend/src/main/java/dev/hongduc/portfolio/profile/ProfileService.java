package dev.hongduc.portfolio.profile;

import dev.hongduc.portfolio.common.Lang;
import dev.hongduc.portfolio.common.LocalizedText;
import dev.hongduc.portfolio.common.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class ProfileService {

	private static final long SINGLE_PROFILE_ID = 1L;

	private final ProfileRepository repository;

	ProfileService(ProfileRepository repository) {
		this.repository = repository;
	}

	@Transactional(readOnly = true)
	ProfileDto get(Lang lang) {
		Profile p = repository.findById(SINGLE_PROFILE_ID)
				.orElseThrow(() -> new NotFoundException("Profile has not been set up"));
		return new ProfileDto(
				p.fullName,
				new LocalizedText(p.headlineEn, p.headlineVi).in(lang),
				new LocalizedText(p.bioEn, p.bioVi).in(lang),
				p.location,
				p.openToWork,
				new LocalizedText(p.nowLearningEn, p.nowLearningVi).in(lang),
				p.email,
				p.githubUrl,
				p.linkedinUrl,
				p.avatarUrl,
				p.cvUrl,
				p.yearsOfExperience);
	}
}
