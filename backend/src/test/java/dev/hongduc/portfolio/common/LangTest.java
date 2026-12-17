package dev.hongduc.portfolio.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class LangTest {

	@Test
	void missingLangDefaultsToEnglish() {
		assertThat(Lang.parse(null)).isEqualTo(Lang.EN);
	}

	@Test
	void parsesSupportedLanguagesCaseInsensitively() {
		assertThat(Lang.parse("vi")).isEqualTo(Lang.VI);
		assertThat(Lang.parse("EN")).isEqualTo(Lang.EN);
	}

	@Test
	void rejectsUnsupportedLanguage() {
		assertThatThrownBy(() -> Lang.parse("fr")).isInstanceOf(InvalidLangException.class);
	}
}
