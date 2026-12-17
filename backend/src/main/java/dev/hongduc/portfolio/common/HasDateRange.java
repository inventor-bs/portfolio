package dev.hongduc.portfolio.common;

import java.time.LocalDate;

public interface HasDateRange {

	LocalDate startedOn();

	LocalDate endedOn();
}
