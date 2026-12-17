package dev.hongduc.portfolio.project;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "project_link")
class ProjectLink {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "project_id")
	Project project;

	String label;

	String url;

	@Column(name = "display_order")
	int displayOrder;

	protected ProjectLink() {
	}

	ProjectLink(Project project, String label, String url, int displayOrder) {
		this.project = project;
		this.label = label;
		this.url = url;
		this.displayOrder = displayOrder;
	}
}
