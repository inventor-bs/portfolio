package dev.hongduc.portfolio.skill;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "skill")
public class Skill {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	Long id;

	String name;

	String category;

	@Column(name = "icon_key")
	String iconKey;

	@Column(name = "display_order")
	int displayOrder;

	public String getName() {
		return name;
	}

	public String getCategory() {
		return category;
	}

	public String getIconKey() {
		return iconKey;
	}

	public int getDisplayOrder() {
		return displayOrder;
	}
}
