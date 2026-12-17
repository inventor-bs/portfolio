package dev.hongduc.portfolio.project;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

interface ProjectRepository extends JpaRepository<Project, Long>, JpaSpecificationExecutor<Project> {

	// Load skills in the same query so listing projects does not issue one query per project.
	@Override
	@EntityGraph(attributePaths = "skills")
	List<Project> findAll(Specification<Project> spec, Sort sort);

	@EntityGraph(attributePaths = "skills")
	Optional<Project> findBySlugAndStatus(String slug, ProjectStatus status);
}
