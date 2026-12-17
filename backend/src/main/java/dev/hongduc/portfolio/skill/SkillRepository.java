package dev.hongduc.portfolio.skill;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SkillRepository extends JpaRepository<Skill, Long> {

	List<Skill> findAllByOrderByDisplayOrderAsc();

	List<Skill> findByNameIn(Collection<String> names);
}
