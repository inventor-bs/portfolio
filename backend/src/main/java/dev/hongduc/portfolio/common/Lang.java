package dev.hongduc.portfolio.common;

public enum Lang {
	EN, VI;

	public static Lang parse(String raw) {
		if (raw == null) {
			return EN;
		}
		return switch (raw.toLowerCase()) {
			case "en" -> EN;
			case "vi" -> VI;
			default -> throw new InvalidLangException(raw);
		};
	}
}
