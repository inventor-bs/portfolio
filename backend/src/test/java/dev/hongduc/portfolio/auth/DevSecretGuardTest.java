package dev.hongduc.portfolio.auth;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class DevSecretGuardTest {

	@Test
	void rejectsTheSampleSecretOutsideDev() {
		assertThatThrownBy(() -> DevSecretGuard.check(DevSecretGuard.DEV_SAMPLE_SECRET, false))
				.isInstanceOf(IllegalStateException.class);
	}

	@Test
	void allowsTheSampleSecretInDev() {
		assertThatCode(() -> DevSecretGuard.check(DevSecretGuard.DEV_SAMPLE_SECRET, true)).doesNotThrowAnyException();
	}

	@Test
	void rejectsSecretsShorterThan32Bytes() {
		assertThatThrownBy(() -> DevSecretGuard.check("too-short", true)).isInstanceOf(IllegalStateException.class);
		assertThatThrownBy(() -> DevSecretGuard.check(null, true)).isInstanceOf(IllegalStateException.class);
	}

	@Test
	void allowsALongCustomSecretAnywhere() {
		assertThatCode(() -> DevSecretGuard.check("a-real-secret-that-is-long-enough-1234567890", false))
				.doesNotThrowAnyException();
	}
}
