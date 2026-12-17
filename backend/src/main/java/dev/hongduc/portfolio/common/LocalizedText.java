package dev.hongduc.portfolio.common;

public record LocalizedText(String en, String vi) {

	/** Returns the requested language, or the other one when the requested text is null or blank. */
	public String in(Lang lang) {
		String preferred = lang == Lang.VI ? vi : en;
		String other = lang == Lang.VI ? en : vi;
		if (hasText(preferred)) {
			return preferred;
		}
		return hasText(other) ? other : null;
	}

	private static boolean hasText(String s) {
		return s != null && !s.isBlank();
	}
}
