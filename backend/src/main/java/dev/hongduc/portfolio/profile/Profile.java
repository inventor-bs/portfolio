package dev.hongduc.portfolio.profile;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;

@Entity
@Table(name = "profile")
class Profile {

	@Id
	Long id;

	@Column(name = "full_name")
	String fullName;

	@Column(name = "headline_en")
	String headlineEn;

	@Column(name = "headline_vi")
	String headlineVi;

	@Column(name = "bio_en")
	String bioEn;

	@Column(name = "bio_vi")
	String bioVi;

	String location;

	@Column(name = "open_to_work")
	boolean openToWork;

	@Column(name = "now_learning_en")
	String nowLearningEn;

	@Column(name = "now_learning_vi")
	String nowLearningVi;

	String email;

	@Column(name = "github_url")
	String githubUrl;

	@Column(name = "linkedin_url")
	String linkedinUrl;

	@Column(name = "avatar_url")
	String avatarUrl;

	@Column(name = "cv_url")
	String cvUrl;

	@Column(name = "years_of_experience")
	BigDecimal yearsOfExperience;
}
