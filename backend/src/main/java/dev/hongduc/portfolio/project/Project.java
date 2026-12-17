package dev.hongduc.portfolio.project;

import dev.hongduc.portfolio.skill.Skill;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "project")
class Project {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	Long id;

	String slug;

	@Column(name = "title_en")
	String titleEn;

	@Column(name = "title_vi")
	String titleVi;

	@Column(name = "summary_en")
	String summaryEn;

	@Column(name = "summary_vi")
	String summaryVi;

	@Column(name = "content_en")
	String contentEn;

	@Column(name = "content_vi")
	String contentVi;

	@Column(name = "cover_image_url")
	String coverImageUrl;

	@Column(name = "repo_url")
	String repoUrl;

	@Column(name = "live_url")
	String liveUrl;

	@Enumerated(EnumType.STRING)
	ProjectKind kind;

	boolean featured;

	@Enumerated(EnumType.STRING)
	ProjectStatus status;

	@Column(name = "started_on")
	LocalDate startedOn;

	@Column(name = "ended_on")
	LocalDate endedOn;

	@Column(name = "display_order")
	int displayOrder;

	@ManyToMany
	@JoinTable(name = "project_skill",
			joinColumns = @JoinColumn(name = "project_id"),
			inverseJoinColumns = @JoinColumn(name = "skill_id"))
	Set<Skill> skills = new LinkedHashSet<>();

	// A Set, not a List: fetching skills and links in one join returns each link once per skill,
	// and a List would keep those repeats.
	@OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("displayOrder")
	Set<ProjectLink> links = new LinkedHashSet<>();
}
