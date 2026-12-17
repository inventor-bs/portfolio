package dev.hongduc.portfolio.skill;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class SkillService {

	private final SkillRepository repository;

	SkillService(SkillRepository repository) {
		this.repository = repository;
	}

	@Transactional(readOnly = true)
	List<SkillDto> list() {
		return repository.findAllByOrderByDisplayOrderAsc().stream().map(SkillDto::from).toList();
	}
}
