package dev.hongduc.portfolio.common;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class LocalizedTextTest {

	@Test
	void returnsRequestedLanguageWhenPresent() {
		assertThat(new LocalizedText("Hello", "Xin chào").in(Lang.VI)).isEqualTo("Xin chào");
	}

	@Test
	void fallsBackToEnglishWhenVietnameseIsNullOrBlank() {
		assertThat(new LocalizedText("Hello", null).in(Lang.VI)).isEqualTo("Hello");
		assertThat(new LocalizedText("Hello", "  ").in(Lang.VI)).isEqualTo("Hello");
	}

	@Test
	void fallsBackToVietnameseWhenEnglishIsBlank() {
		assertThat(new LocalizedText("", "Xin chào").in(Lang.EN)).isEqualTo("Xin chào");
	}

	@Test
	void returnsNullWhenBothLanguagesAreEmpty() {
		assertThat(new LocalizedText(null, null).in(Lang.EN)).isNull();
	}
}
